<script setup>
import { ref, inject, onMounted } from 'vue';
import { sendKakaoStore } from '@/stores/sendKakao';
import { settingStore } from '@/stores/setting';
import Loading from '../common/Loading.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import SettingKakaoForm from './SettingKakaoForm.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSendKakao = sendKakaoStore();
const storeSetting = settingStore();

const refSettingKakaoFormRegister = ref();
const refSettingKakaoFormRemove = ref();
const refSettingKakaoFormMove = ref();
const refSettingKakaoFormCancel = ref();

const flagSettingKakaoFormRegister = ref(false);
const flagSettingKakaoFormRemove = ref(false);
const flagSettingKakaoFormMove = ref(false);
const flagSettingKakaoFormCancel = ref(false);

const loading = ref(false);

const confirmMessageSendKakao = ref('');

onMounted(() => {
	fnListSendKakao();
    fnListSendKakaoTemplate();
});

const fnListSendKakao = () => {
	loading.value = true;
	storeSendKakao
		.getSendKakaoList()
		.then(data => {
			console.log(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnListSendKakaoTemplate = () => {
	loading.value = true;
	storeSendKakao
		.getSendKakaoTemplateList()
		.then(data => {
			console.log(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnInsertSendKakaoRegister = () => {
	flagSettingKakaoFormRegister.value = true;
	flagSettingKakaoFormRemove.value = false;
	flagSettingKakaoFormMove.value = false;
	flagSettingKakaoFormCancel.value = false;

	setTimeout(() => {
		refSettingKakaoFormRegister.value.initFormAction({ action: 'register' });
	}, 1);
};

const fnInsertSendKakaoRemove = () => {
	flagSettingKakaoFormRegister.value = false;
	flagSettingKakaoFormRemove.value = true;
	flagSettingKakaoFormMove.value = false;
	flagSettingKakaoFormCancel.value = false;

	setTimeout(() => {
		refSettingKakaoFormRemove.value.initFormAction({ action: 'remove' });
	}, 1);
};

const fnInsertSendKakaoMove = () => {
	flagSettingKakaoFormRegister.value = false;
	flagSettingKakaoFormRemove.value = false;
	flagSettingKakaoFormMove.value = true;
	flagSettingKakaoFormCancel.value = false;

	setTimeout(() => {
		refSettingKakaoFormMove.value.initFormAction({ action: 'move' });
	}, 1);
};

const fnInsertSendKakaoCancel = () => {
	flagSettingKakaoFormRegister.value = false;
	flagSettingKakaoFormRemove.value = false;
	flagSettingKakaoFormMove.value = false;
	flagSettingKakaoFormCancel.value = true;

	setTimeout(() => {
		refSettingKakaoFormCancel.value.initFormAction({ action: 'cancel' });
	}, 1);
};

let tempObjDeletSendKakao = null;
const fnDeleteSendKakao = obj => {
	tempObjDeletSendKakao = obj;

	confirmMessageSendKakao.value = '정말로 삭제하시겠습니까?';
};

const fnUpdateSendKakaoRegister = val => {
	flagSettingKakaoFormRegister.value = true;

	setTimeout(() => {
		refSettingKakaoFormRegister.value.init(JSON.parse(val));
	}, 1);
};

const fnUpdateSendKakaoRemove = val => {
	flagSettingKakaoFormRemove.value = true;

	setTimeout(() => {
		refSettingKakaoFormRemove.value.init(JSON.parse(val));
	}, 1);
};

const fnUpdateSendKakaoMove = val => {
	flagSettingKakaoFormMove.value = true;

	setTimeout(() => {
		refSettingKakaoFormMove.value.init(JSON.parse(val));
	}, 1);
};

const fnUpdateSendKakaoCancel = val => {
	flagSettingKakaoFormCancel.value = true;

	setTimeout(() => {
		refSettingKakaoFormCancel.value.init(JSON.parse(val));
	}, 1);
};

const fnDeleteComplete = () => {
	loading.value = true;
	storeSendKakao
		.deleteSendKakao(tempObjDeletSendKakao)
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

	confirmMessageSendKakao.value = '';
};
const fnApiComplete = () => {
	flagSettingKakaoFormRegister.value = false;
	flagSettingKakaoFormRemove.value = false;
	flagSettingKakaoFormMove.value = false;
	flagSettingKakaoFormCancel.value = false;

	fnListSendKakao();
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="kakao-wrap">
		<section>
			<h2>예약 등록(복사)시</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendKakaoRegister">
							<IconPlus /> 카카오메시지발송 추가
						</button>

						<SettingKakaoForm ref="refSettingKakaoFormRegister" v-if="flagSettingKakaoFormRegister"
							@apiComplete="fnApiComplete" @modalClose="flagSettingKakaoFormRegister = false"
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
								<tr v-for="kakao in storeSendKakao.sendKakaoList.filter(obj => {
									return obj.action === 'register';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ kakao.template_message }}</textarea>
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
											{{ kakao.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(kakao.send_time) }}
										</div>

										<div class="mt-1" v-if="kakao.sent_ago_day">
											<span class="label">발송일</span>
											{{ kakao.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ kakao.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendKakaoRegister(JSON.stringify(kakao))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendKakao(kakao)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendKakao.sendKakaoList.filter(obj => {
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

			<ModalConfirm v-if="confirmMessageSendKakao" dynamicId="modalConfirm" :msg="confirmMessageSendKakao"
				@modalClose="confirmMessageSendKakao = ''" @exYes="fnDeleteComplete" />
		</section>

		<section>
			<h2>예약 이동시</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendKakaoMove">
							<IconPlus /> 카카오메시지발송 추가
						</button>

						<SettingKakaoForm ref="refSettingKakaoFormMove" v-if="flagSettingKakaoFormMove"
							@apiComplete="fnApiComplete" @modalClose="flagSettingKakaoFormMove = false"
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
								<tr v-for="kakao in storeSendKakao.sendKakaoList.filter(obj => {
									return obj.action === 'move';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ kakao.template_message }}</textarea>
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
											{{ kakao.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(kakao.send_time) }}
										</div>

										<div class="mt-1" v-if="kakao.sent_ago_day">
											<span class="label">발송일</span>
											{{ kakao.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ kakao.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendKakaoMove(JSON.stringify(kakao))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendKakao(kakao)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendKakao.sendKakaoList.filter(obj => {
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
						<button v-on:click="fnInsertSendKakaoRemove">
							<IconPlus /> 카카오메시지발송추가
						</button>

						<SettingKakaoForm ref="refSettingKakaoFormRemove" v-if="flagSettingKakaoFormRemove"
							@apiComplete="fnApiComplete" @modalClose="flagSettingKakaoFormRemove = false"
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
								<tr v-for="kakao in storeSendKakao.sendKakaoList.filter(obj => {
									return obj.action === 'remove';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ kakao.template_message }}</textarea>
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
											{{ kakao.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(kakao.send_time) }}
										</div>

										<div class="mt-1" v-if="kakao.sent_ago_day">
											<span class="label">발송일</span>
											{{ kakao.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ kakao.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendKakaoRemove(JSON.stringify(kakao))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendKakao(kakao)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendKakao.sendKakaoList.filter(obj => {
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
						<button v-on:click="fnInsertSendKakaoCancel">
							<IconPlus /> 카카오메시지발송추가
						</button>

						<SettingKakaoForm ref="refSettingKakaoFormCancel" v-if="flagSettingKakaoFormCancel"
							@apiComplete="fnApiComplete" @modalClose="flagSettingKakaoFormCancel = false"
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
								<tr v-for="kakao in storeSendKakao.sendKakaoList.filter(obj => {
									return obj.action === 'cancel';
								})">
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												<textarea disabled>{{ kakao.template_message }}</textarea>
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
											{{ kakao.send_time == '0000' ? '즉시 전송' : stringUtil.toTime(kakao.send_time) }}
										</div>

										<div class="mt-1" v-if="kakao.sent_ago_day">
											<span class="label">발송일</span>
											{{ kakao.sent_ago_day }}
											일전
										</div>
									</td>
									<td>{{ kakao.use_yn }}</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendKakaoCancel(JSON.stringify(kakao))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendKakao(kakao)">
											<IconTrash />
										</button>
									</td>
								</tr>
								<tr v-if="
									storeSendKakao.sendKakaoList.filter(obj => {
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
.kakao-wrap {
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
