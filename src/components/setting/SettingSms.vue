<script setup>
import { ref, inject, onMounted } from 'vue';
import { sendSmsStore } from '@/stores/sendSms';
import { settingStore } from '@/stores/setting';
import Loading from '../common/Loading.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import SettingSmsForm from './SettingSmsForm.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSendSms = sendSmsStore();
const storeSetting = settingStore();

const refSettingSmsFormRegister = ref();
const refSettingSmsFormRemove = ref();
const refSettingSmsFormMove = ref();
const refSettingSmsFormCancel = ref();

const flagSettingSmsFormRegister = ref(false);
const flagSettingSmsFormRemove = ref(false);
const flagSettingSmsFormMove = ref(false);
const flagSettingSmsFormCancel = ref(false);

const loading = ref(false);

const confirmMessageSendSms = ref('');

onMounted(() => {
	fnListSendSms();
});

const fnListSendSms = () => {
	loading.value = true;
	storeSendSms
		.getSendSmsList()
		.then(data => {
			//console.log(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnInsertSendSmsRegister = () => {
	flagSettingSmsFormRegister.value = true;
	flagSettingSmsFormRemove.value = false;
	flagSettingSmsFormMove.value = false;
	flagSettingSmsFormCancel.value = false;

	setTimeout(() => {
		refSettingSmsFormRegister.value.initFormAction({ action: 'register' });
	}, 1);
};

const fnInsertSendSmsRemove = () => {
	flagSettingSmsFormRegister.value = false;
	flagSettingSmsFormRemove.value = true;
	flagSettingSmsFormMove.value = false;
	flagSettingSmsFormCancel.value = false;

	setTimeout(() => {
		refSettingSmsFormRemove.value.initFormAction({ action: 'remove' });
	}, 1);
};

const fnInsertSendSmsMove = () => {
	flagSettingSmsFormRegister.value = false;
	flagSettingSmsFormRemove.value = false;
	flagSettingSmsFormMove.value = true;
	flagSettingSmsFormCancel.value = false;

	setTimeout(() => {
		refSettingSmsFormMove.value.initFormAction({ action: 'move' });
	}, 1);
};

const fnInsertSendSmsCancel = () => {
	flagSettingSmsFormRegister.value = false;
	flagSettingSmsFormRemove.value = false;
	flagSettingSmsFormMove.value = false;
	flagSettingSmsFormCancel.value = true;

	setTimeout(() => {
		refSettingSmsFormCancel.value.initFormAction({ action: 'cancel' });
	}, 1);
};

let tempObjDeletSendSms = null;
const fnDeleteSendSms = obj => {
	tempObjDeletSendSms = obj;

	confirmMessageSendSms.value = '정말로 삭제하시겠습니까?';
};

const fnUpdateSendSmsRegister = val => {
	flagSettingSmsFormRegister.value = true;

	setTimeout(() => {
		refSettingSmsFormRegister.value.init(JSON.parse(val));
	}, 1);
};

const fnUpdateSendSmsRemove = val => {
	flagSettingSmsFormRemove.value = true;

	setTimeout(() => {
		refSettingSmsFormRemove.value.init(JSON.parse(val));
	}, 1);
};

const fnUpdateSendSmsMove = val => {
	flagSettingSmsFormMove.value = true;

	setTimeout(() => {
		refSettingSmsFormMove.value.init(JSON.parse(val));
	}, 1);
};

const fnUpdateSendSmsCancel = val => {
	flagSettingSmsFormCancel.value = true;

	setTimeout(() => {
		refSettingSmsFormCancel.value.init(JSON.parse(val));
	}, 1);
};

const fnDeleteComplete = () => {
	loading.value = true;
	storeSendSms
		.deleteSendSms(tempObjDeletSendSms)
		.then(data => {
			if (data.status == '200') {
				fnApiComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});

	confirmMessageSendSms.value = '';
};

//문자발송 확인 관리자 새창열기
const fnSmsAdmin = () => {
	window.open(
		`${storeSendSms.smsDomain}/${util.stringToHex(storeSetting.settingData[0].sms_member_id).substr(0, 16).padStart(24, '0')}`,
		'messagelab',
		''
	);
};

const fnApiComplete = () => {
	flagSettingSmsFormRegister.value = false;
	flagSettingSmsFormRemove.value = false;
	flagSettingSmsFormMove.value = false;
	flagSettingSmsFormCancel.value = false;

	fnListSendSms();
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="sms-wrap">
		<button v-on:click="fnSmsAdmin">문자발송 확인</button>
		<section>
			<h2>예약 등록(복사)시</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendSmsRegister">
							<IconPlus /> SMS발송 추가
						</button>

						<SettingSmsForm ref="refSettingSmsFormRegister" v-if="flagSettingSmsFormRegister"
							@apiComplete="fnApiComplete" @modalClose="flagSettingSmsFormRegister = false"
							@alertMessage="fnAlertMessage" />
					</div>

					<div class="item-wrap">
						<table>
							<colgroup>
								<col width="*" />
								<col width="250px" />
								<col width="80px" />
								<col width="100px" />
							</colgroup>
							<thead>
								<tr>
									<th>문자내용</th>
									<th>발송시간</th>
									<th>사용여부</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="sms in storeSendSms.sendSmsList.filter(obj => {
									return obj.action === 'register';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ sms.sms_message }}</textarea>
												<div class="flex">
													<div class="column"></div>
													<div class="column text-right"></div>
												</div>
											</div>
										</div>
									</td>
									<td class="text-left">
										<div>
											<span class="label">발송시간</span>
											{{ sms.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(sms.send_time) }}
										</div>

										<div class="mt-1" v-if="sms.sent_ago_day">
											<span class="label">발송일</span>
											{{ sms.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ sms.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendSmsRegister(JSON.stringify(sms))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendSms(sms)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendSms.sendSmsList.filter(obj => {
										return obj.action === 'register';
									}).length === 0
								">
									<td colspan="4">등록된 데이터가 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>

			<ModalConfirm v-if="confirmMessageSendSms" dynamicId="modalConfirm" :msg="confirmMessageSendSms"
				@modalClose="confirmMessageSendSms = ''" @exYes="fnDeleteComplete" />
		</section>

		<section>
			<h2>예약 이동시</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendSmsMove">
							<IconPlus /> SMS발송 추가
						</button>

						<SettingSmsForm ref="refSettingSmsFormMove" v-if="flagSettingSmsFormMove"
							@apiComplete="fnApiComplete" @modalClose="flagSettingSmsFormMove = false"
							@alertMessage="fnAlertMessage" />
					</div>

					<div class="item-wrap">
						<table>
							<colgroup>
								<col width="*" />
								<col width="250px" />
								<col width="80px" />
								<col width="100px" />
							</colgroup>
							<thead>
								<tr>
									<th>문자내용</th>
									<th>발송시간</th>
									<th>사용여부</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="sms in storeSendSms.sendSmsList.filter(obj => {
									return obj.action === 'move';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ sms.sms_message }}</textarea>
												<div class="flex">
													<div class="column"></div>
													<div class="column text-right"></div>
												</div>
											</div>
										</div>
									</td>
									<td class="text-left">
										<div>
											<span class="label">발송시간</span>
											{{ sms.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(sms.send_time) }}
										</div>

										<div class="mt-1" v-if="sms.sent_ago_day">
											<span class="label">발송일</span>
											{{ sms.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ sms.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendSmsMove(JSON.stringify(sms))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendSms(sms)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendSms.sendSmsList.filter(obj => {
										return obj.action === 'move';
									}).length === 0
								">
									<td colspan="4">등록된 데이터가 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</section>

		

		<section>
			<h2>예약 삭제시</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendSmsRemove">
							<IconPlus /> SMS발송추가
						</button>

						<SettingSmsForm ref="refSettingSmsFormRemove" v-if="flagSettingSmsFormRemove"
							@apiComplete="fnApiComplete" @modalClose="flagSettingSmsFormRemove = false"
							@alertMessage="fnAlertMessage" />
					</div>

					<div class="item-wrap">
						<table>
							<colgroup>
								<col width="*" />
								<col width="250px" />
								<col width="80px" />
								<col width="100px" />
							</colgroup>
							<thead>
								<tr>
									<th>문자내용</th>
									<th>발송시간</th>
									<th>사용여부</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="sms in storeSendSms.sendSmsList.filter(obj => {
									return obj.action === 'remove';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ sms.sms_message }}</textarea>
												<div class="flex">
													<div class="column"></div>
													<div class="column text-right"></div>
												</div>
											</div>
										</div>
									</td>
									<td class="text-left">
										<div>
											<span class="label">발송시간</span>
											{{ sms.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(sms.send_time) }}
										</div>

										<div class="mt-1" v-if="sms.sent_ago_day">
											<span class="label">발송일</span>
											{{ sms.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ sms.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendSmsRemove(JSON.stringify(sms))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendSms(sms)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendSms.sendSmsList.filter(obj => {
										return obj.action === 'remove';
									}).length === 0
								">
									<td colspan="4">등록된 데이터가 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</section>

		<section> <!-- 예약취소는 상태관리의 값의 변화(status_idx=1)에 따라 -->
			<h2>예약 취소시</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendSmsCancel">
							<IconPlus /> SMS발송추가
						</button>

						<SettingSmsForm ref="refSettingSmsFormCancel" v-if="flagSettingSmsFormCancel"
							@apiComplete="fnApiComplete" @modalClose="flagSettingSmsFormCancel = false"
							@alertMessage="fnAlertMessage" />
					</div>

					<div class="item-wrap">
						<table>
							<colgroup>
								<col width="*" />
								<col width="250px" />
								<col width="80px" />
								<col width="100px" />
							</colgroup>
							<thead>
								<tr>
									<th>문자내용</th>
									<th>발송시간</th>
									<th>사용여부</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="sms in storeSendSms.sendSmsList.filter(obj => {
									return obj.action === 'cancel';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ sms.sms_message }}</textarea>
												<div class="flex">
													<div class="column"></div>
													<div class="column text-right"></div>
												</div>
											</div>
										</div>
									</td>
									<td class="text-left">
										<div>
											<span class="label">발송시간</span>
											{{ sms.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(sms.send_time) }}
										</div>

										<div class="mt-1" v-if="sms.sent_ago_day">
											<span class="label">발송일</span>
											{{ sms.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ sms.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendSmsCancel(JSON.stringify(sms))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendSms(sms)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendSms.sendSmsList.filter(obj => {
										return obj.action === 'cancel';
									}).length === 0
								">
									<td colspan="4">등록된 데이터가 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</section>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.sms-wrap {
	position: relative;
	width: 800px;

	section {
		box-shadow: 5px 5px 5px 5px #efefef;

		width: 800px;
		margin-top: 30px;
		position: relative;
		padding: 10px;

		border: 1px solid #ccc;
		border-radius: 5px;

		h2 {
			position: absolute;
			top: -10px;

			padding: 0 5px;

			font-size: 14px;
			font-weight: bold;
			color: #999;

			background-color: #fff;
		}

		.wrap {
			display: flex;

			.section-row {
				flex: 1 1 0;

				padding: 10px;

				.section-item {
					flex: 1 1 0;
				}

				.item-wrap {
					margin: 10px 0 0 0;
					padding: 10px;
					min-height: 320px;
					border: 1px solid #ccc;
					border-radius: 5px;

					.scroll-wrap {
						height: 300px;
						overflow-y: auto;
					}

					table {
						width: 100%;
						border-collapse: separate;
						border-spacing: 0;

						border-left: 1px solid #000;

						thead {
							position: sticky;
							background-color: #efefef;
							top: 0;

							tr {
								th {
									border-top: none !important;
									border-bottom: none !important;
									box-shadow: inset 0 1px 0 #000000, inset 0 -1px 0 #000000;
									padding: 1px 0;
								}
							}
						}

						tbody:nth-of-type(1) {
							tr:nth-of-type(1) {
								td {
									border-top: none !important;
								}
							}
						}

						tr {

							th,
							td {
								padding: 5px 0;
								text-align: center;
								border-right: 1px solid #000;
								border-bottom: 1px solid #000;

								button {
									border: 1px solid #000;
									background-color: #fff;

									svg {
										display: flex;
									}
								}

								svg {
									cursor: pointer;
								}

								.mobile-wrap {
									height: auto;

									textarea {
										min-height: 200px;
									}
								}
							}

							td {
								padding: 5px;
							}
						}
					}
				}

				.btn-wrap {
					position: relative;

					width: 100%;
					padding: 0 5px;

					button {
						margin: 0 5px;
						padding: 9 5px;
						height: 30px;

						border: 1px solid #000;

						background-color: #fff;
					}
				}

				.day {
					width: 80px;
				}

				.range {
					flex: 1 1 0;
				}
			}
		}

		.flex {
			display: flex;

			.flex-section {
				flex: 1 1 0;
			}
		}

		.label {
			display: inline-block;
			width: 60px;
			font-weight: bold;
		}
	}
}
</style>
