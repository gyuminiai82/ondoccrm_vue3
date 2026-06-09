<script setup>
import { ref, inject, onMounted } from 'vue';
import { sendSmsBoilerplateStore } from '@/stores/sendSmsBoilerplate';
import { sendSmsBoilerplateGroupStore } from '@/stores/sendSmsBoilerplateGroup';
import { settingStore } from '@/stores/setting';
import Loading from '../common/Loading.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import SettingSmsBoilerplateForm from './SettingSmsBoilerplateForm.vue';
import SettingSmsBoilerplateGroupForm from './SettingSmsBoilerplateGroupForm.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSendSmsBoilerplate = sendSmsBoilerplateStore();
const storeSendSmsBoilerplateGroup = sendSmsBoilerplateGroupStore();
const storeSetting = settingStore();

const refSettingSmsBoilerplateForm = ref();
const refSettingSmsBoilerplateGroupForm = ref();

const flagSettingSmsBoilerplateForm = ref(false);
const flagSettingSmsBoilerplateGroupForm = ref(false);

const loading = ref(false);

const confirmMessageSendSms = ref('');
const confirmMessageSendSmsGroup = ref('');

onMounted(() => {
	fnListSendSms();
	fnListSendSmsGroup();
});

const fnListSendSmsGroup = () => {
	loading.value = true;
	storeSendSmsBoilerplateGroup
		.getSendSmsBoilerplateGroupList({ use_yn: '' })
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

const group_idx = ref('');
const fnListSendSms = () => {
	loading.value = true;
	storeSendSmsBoilerplate
		.getSendSmsBoilerplateList({ use_yn: '', sms_boilerplate_group_idx: group_idx.value })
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

//상용구 그룹
const fnInsertSendSmsBoilerplateGroup = () => {
	flagSettingSmsBoilerplateGroupForm.value = true;
};

let tempObjDeletSendSmsGroup = null;
const fnDeleteSendSmsGroup = obj => {
	tempObjDeletSendSmsGroup = obj;

	confirmMessageSendSmsGroup.value = '정말로 삭제하시겠습니까?';
};

const fnUpdateSendSmsBoilerplateGroup = val => {
	flagSettingSmsBoilerplateGroupForm.value = true;

	setTimeout(() => {
		refSettingSmsBoilerplateGroupForm.value.init(JSON.parse(val));
	}, 1);
};

const fnDeleteCompleteGroup = () => {
	loading.value = true;
	storeSendSmsBoilerplateGroup
		.deleteSendSmsBoilerplateGroup(tempObjDeletSendSmsGroup)
		.then(data => {
			if (data.status == '200') {
				fnApiGroupComplete();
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

	confirmMessageSendSmsGroup.value = '';
};

//상용구
const fnInsertSendSmsBoilerplate = () => {
	flagSettingSmsBoilerplateForm.value = true;

	setTimeout(() => {
		refSettingSmsBoilerplateForm.value.initFormAction({ action: 'register' });
	}, 1);
};

let tempObjDeletSendSms = null;
const fnDeleteSendSms = obj => {
	tempObjDeletSendSms = obj;

	confirmMessageSendSms.value = '정말로 삭제하시겠습니까?';
};

const fnUpdateSendSmsBoilerplate = val => {
	flagSettingSmsBoilerplateForm.value = true;

	setTimeout(() => {
		refSettingSmsBoilerplateForm.value.init(JSON.parse(val));
	}, 1);
};

const fnDeleteComplete = () => {
	loading.value = true;
	storeSendSmsBoilerplate
		.deleteSendSmsBoilerplate(tempObjDeletSendSms)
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
//상용구

//문자발송 확인 관리자 새창열기
const fnSmsAdmin = () => {
	window.open(
		`${storeSendSmsBoilerplate.smsDomain}/${util
			.stringToHex(storeSetting.settingData[0].sms_member_id)
			.substr(0, 16)
			.padStart(24, '0')}`,
		'messagelab',
		''
	);
};

const fnApiComplete = () => {
	flagSettingSmsBoilerplateForm.value = false;

	fnListSendSms();
};

const fnApiGroupComplete = () => {
	flagSettingSmsBoilerplateGroupForm.value = false;

	fnListSendSmsGroup();
};


const fnSendSmsGroupSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList[idx - 1];
	} else if (direction == 'down') {
		tempObj = storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ sms_boilerplate_group_idx: obj.sms_boilerplate_group_idx, sort: tempObj.sort });
	arrTemp.push({ sms_boilerplate_group_idx: tempObj.sms_boilerplate_group_idx, sort: obj.sort });

	loading.value = true;
	storeSendSmsBoilerplateGroup
		.updateSendSmsBoilerplateGroupSort({ arrSms: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnApiGroupComplete();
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
};

const fnSendSmsSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = storeSendSmsBoilerplate.sendSmsBoilerplateList[idx - 1];
	} else if (direction == 'down') {
		tempObj = storeSendSmsBoilerplate.sendSmsBoilerplateList[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ sms_boilerplate_idx: obj.sms_boilerplate_idx, sort: tempObj.sort });
	arrTemp.push({ sms_boilerplate_idx: tempObj.sms_boilerplate_idx, sort: obj.sort });

	loading.value = true;
	storeSendSmsBoilerplate
		.updateSendSmsBoilerplateSort({ arrSms: JSON.stringify(arrTemp) })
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
};


const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="sms-boilerplate-wrap">
		<button v-on:click="fnSmsAdmin">문자발송 확인</button>

		<section>
			<h2>상용구 그룹 관리</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="btn-wrap text-right">
						<button v-on:click="fnInsertSendSmsBoilerplateGroup"><IconPlus /> 그룹 추가</button>

						<SettingSmsBoilerplateGroupForm
							ref="refSettingSmsBoilerplateGroupForm"
							v-if="flagSettingSmsBoilerplateGroupForm"
							@apiComplete="fnApiGroupComplete"
							@modalClose="flagSettingSmsBoilerplateGroupForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>

					<div class="item-wrap">
						<table>
							<colgroup>
								<col width="*" />
								<col width="80px" />
								<col width="80px" />
							</colgroup>
							<thead>
								<tr>
									<th>그룹명</th>
									<th>순서</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="(group , index) in storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList">
									<td>{{ group.group_title }}</td>
									<td>
										<button
											v-if="index != 0"
											v-bind:class="index != storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList.length - 1 ? 'mr-5' : ''"
											v-on:click="fnSendSmsGroupSort('up', group, index)"
										>
											<IconArrowUp />
										</button>
										<button
											v-if="index != storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList.length - 1"
											v-on:click="fnSendSmsGroupSort('down', group, index)"
										>
											<IconArrowDown />
										</button>
									</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendSmsBoilerplateGroup(JSON.stringify(group))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendSmsGroup(group)"><IconTrash /></button>
									</td>
								</tr>
								<tr v-if="storeSendSmsBoilerplate.sendSmsBoilerplateList.length == 0">
									<td colspan="4">등록된 데이터가 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
		</section>

		<section>
			<h2>상용구 관리</h2>
			<div class="wrap">
				<div class="section-row">
					<div class="flex">
						<div class="btn-wrap text flex">
							<select name="group" id="group" v-model="group_idx" v-on:change="fnListSendSms">
								<option value="">전체</option>
								<option
									v-for="group in storeSendSmsBoilerplateGroup.sendSmsBoilerplateGroupList"
									v-bind:value="group.sms_boilerplate_group_idx"
								>
									{{ group.group_title }}
								</option>
							</select>
						</div>

						<div class="btn-wrap text-right">
							<button v-on:click="fnInsertSendSmsBoilerplate"><IconPlus /> 상용구 추가</button>

							<SettingSmsBoilerplateForm
								ref="refSettingSmsBoilerplateForm"
								v-if="flagSettingSmsBoilerplateForm"
								@apiComplete="fnApiComplete"
								@modalClose="flagSettingSmsBoilerplateForm = false"
								@alertMessage="fnAlertMessage"
							/>
						</div>
					</div>

					<div class="item-wrap">
						<table>
							<colgroup>
								<col width="150px" />
								<col width="*" />
								<col width="80px" />
								<col width="80px" />
								<col width="80px" />
							</colgroup>
							<thead>
								<tr>
									<th>상용구명칭</th>
									<th>문자내용</th>
									<th>사용여부</th>
									<th>순서</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="(sms, index) in storeSendSmsBoilerplate.sendSmsBoilerplateList">
									<td>{{ sms.sms_title }}</td>
									<td>
										<div class="mobile-wrap">
											<div class="mobile">
												{{ sms.sms_message }}
											</div>
										</div>
									</td>
									<td>{{ sms.use_yn }}</td>
									<td>
										<button
											v-if="index != 0"
											v-bind:class="index != storeSendSmsBoilerplate.sendSmsBoilerplateList.length - 1 ? 'mr-5' : ''"
											v-on:click="fnSendSmsSort('up', sms, index)"
										>
											<IconArrowUp />
										</button>
										<button
											v-if="index != storeSendSmsBoilerplate.sendSmsBoilerplateList.length - 1"
											v-on:click="fnSendSmsSort('down', sms, index)"
										>
											<IconArrowDown />
										</button>
									</td>
									<td>
										<button class="mr-5" v-on:click="fnUpdateSendSmsBoilerplate(JSON.stringify(sms))">
											<IconModify />
										</button>
										<button v-on:click="fnDeleteSendSms(sms)"><IconTrash /></button>
									</td>
								</tr>
								<tr v-if="storeSendSmsBoilerplate.sendSmsBoilerplateList.length == 0">
									<td colspan="4">등록된 데이터가 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>

			<ModalConfirm
				v-if="confirmMessageSendSmsGroup"
				dynamicId="modalConfirm"
				:msg="confirmMessageSendSmsGroup"
				@modalClose="confirmMessageSendSmsGroup = ''"
				@exYes="fnDeleteCompleteGroup"
			/>

			<ModalConfirm
				v-if="confirmMessageSendSms"
				dynamicId="modalConfirm"
				:msg="confirmMessageSendSms"
				@modalClose="confirmMessageSendSms = ''"
				@exYes="fnDeleteComplete"
			/>
		</section>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.sms-boilerplate-wrap {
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

				select {
					height: 30px;
					vertical-align: middle;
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
									width: 100%;
									height: auto;
									padding: 0;
									border: 0;

									.mobile {
										padding: 5px;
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
