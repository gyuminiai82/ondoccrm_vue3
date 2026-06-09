<script setup>
import { ref, onMounted, inject } from 'vue';
import { departmentStore } from '@/stores/department';
import { operationScheduleStatusStore } from '@/stores/operationScheduleStatus';
import { onlineReserveStore } from '@/stores/onlineReserve';
import { onlineReserveDoctalkStore } from '@/stores/onlineReserveDoctalk';
import { settingStore } from '@/stores/setting';
import SettingDepartmentForm from './SettingDepartmentForm.vue';
import SettingStatusForm from './SettingStatusForm.vue';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const storeOperationScheduleStatus = operationScheduleStatusStore();
const storeDepartment = departmentStore();
const storeSetting = settingStore();
const storeOnlineReserve = onlineReserveStore();
const storeOnlineReserveDoctalk = onlineReserveDoctalkStore();

const refSettingDepartmentForm = ref();
const refSettingStatusForm = ref();

const flagSettingDepartmentForm = ref(false);
const flagSettingStatusForm = ref(false);

const listDepartment = ref([]);
const listStatus = ref([]);

const confirmMessageDepartment = ref('');
const loadingDepartment = ref(false);
const confirmMessageStatus = ref('');
const loadingStatus = ref();

onMounted(() => {
	fnListDepartment();
	fnListStatus();
});

const fnListStatus = () => {
	loadingStatus.value = true;
	storeOperationScheduleStatus
		.getOperationScheduleStatusList()
		.then(data => {
			listStatus.value = data;

			storeSetting.scheduleStatus = ref(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loadingStatus.value = false;
		});
};

const fnInsertStatusComplete = () => {
	flagSettingStatusForm.value = false;

	fnListStatus();
};

const fnUpdateStatus = val => {
	flagSettingStatusForm.value = true;

	setTimeout(() => {
		refSettingStatusForm.value.init(JSON.parse(val));
	}, 1);
};

let tempObjDeleteStatus = null;
const fnDeleteStatus = obj => {
	tempObjDeleteStatus = obj;

	confirmMessageStatus.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteStatusComplete = () => {
	loadingStatus.value = true;
	storeOperationScheduleStatus
		.deleteOperationScheduleStatus(tempObjDeleteStatus)
		.then(data => {
			if (data.status == '200') {
				fnInsertStatusComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingStatus.value = false;
		});

	confirmMessageStatus.value = '';
};

const fnStatusSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = listStatus.value[idx - 1];
	} else if (direction == 'down') {
		tempObj = listStatus.value[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ status_idx: obj.status_idx, sort: tempObj.sort });
	arrTemp.push({ status_idx: tempObj.status_idx, sort: obj.sort });

	loadingStatus.value = true;
	storeOperationScheduleStatus
		.updateOperationScheduleStatusSort({ arrStatus: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnInsertStatusComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingStatus.value = false;
		});
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const fnListDepartment = () => {
	loadingDepartment.value = true;
	storeDepartment
		.getDepartmentList()
		.then(data => {
			listDepartment.value = data;

			let tempArr = [];
			data.forEach(obj => {
				if (obj.use_yn == 'Y') tempArr.push({ name: obj.department_name, idx: obj.department_idx, number: obj.department_number });
			});

			storeSetting.departmentCate = ref(tempArr);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loadingDepartment.value = false;
		});
};

const fnInsertDepartmentComplete = () => {
	flagSettingDepartmentForm.value = false;

	fnListDepartment();
};

const fnUpdateDepartment = val => {
	flagSettingDepartmentForm.value = true;

	setTimeout(() => {
		refSettingDepartmentForm.value.init(JSON.parse(val));
	}, 1);
};

let tempObjDeleteDepartment = null;
const fnDeleteDepartment = obj => {
	tempObjDeleteDepartment = obj;

	confirmMessageDepartment.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteDepartmentComplete = () => {
	loadingDepartment.value = true;
	storeDepartment
		.deleteDepartment(tempObjDeleteDepartment)
		.then(data => {
			if (data.status == '200') {
				fnInsertDepartmentComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingDepartment.value = false;
		});

	confirmMessageDepartment.value = '';
};

const fnDepartmentSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = listDepartment.value[idx - 1];
	} else if (direction == 'down') {
		tempObj = listDepartment.value[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ department_idx: obj.department_idx, sort: tempObj.sort });
	arrTemp.push({ department_idx: tempObj.department_idx, sort: obj.sort });

	loadingDepartment.value = true;
	storeDepartment
		.updateDepartmentSort({ arrDepartment: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnInsertDepartmentComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingDepartment.value = false;
		});
};

const fnOnlineReserveSetting = () => {
	storeOnlineReserve.getOnlineReserveMedroom().then(data => {
		storeOnlineReserveDoctalk.postMedroom(data).then(data => {
			if (data.header.code === '0000') {
				//진료실 등록이 성공하면 설정화면 띄움
				storeOnlineReserveDoctalk
					.getToken()
					.then(data => {
						window.open(
							'https://doctalk.co.kr/service/reservation/login?token=' + storeOnlineReserveDoctalk.doctalkToken,
							'doctalk',
							{}
						);
					})
					.catch(() => {
						fnAlertMessage('온라인예약은 가입후 사용하실 수 있습니다.');
					});
			} else {
				fnAlertMessage('진료실 등록이 실패하였습니다.');
			}
		});
	});
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="operation-schedule-wrap">
		<section>
			<h2>부서 관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap">
						<div class="flex">
							<div class="flex-section">
								<button v-on:click="fnOnlineReserveSetting" v-if="storeSetting.onlineReserveYn == 'Y'">
									온라인예약(네이버, 카카오, 당근) 상품설정
								</button>
							</div>
							<div class="flex-section text-right">
								<button v-on:click="flagSettingDepartmentForm = true"><IconPlus /> 부서추가</button>
							</div>
						</div>

						<SettingDepartmentForm
							ref="refSettingDepartmentForm"
							v-if="flagSettingDepartmentForm"
							@insertDepartmentComplete="fnInsertDepartmentComplete"
							@modalClose="flagSettingDepartmentForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>

					<div class="item-wrap">
						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="80px" />
									<col width="80px" />
									<col width="100px" />
									<col width="100px" />
								</colgroup>
								<thead>
									<tr>
										<th>부서명</th>
										<th>부서개수</th>
										<!-- <th>온라인예약 사용여부</th> -->
										<th>사용여부</th>
										<th>순서</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(department, index) in listDepartment">
										<td>{{ department.department_name }}</td>
										<td>{{ department.department_number }}</td>
										<!-- <td>{{ department.online_reserve_yn }}</td> -->
										<td>{{ department.use_yn }}</td>
										<td>
											<button
												v-if="index != 0"
												v-bind:class="index != listDepartment.length - 1 ? 'mr-5' : ''"
												v-on:click="fnDepartmentSort('up', department, index)"
											>
												<IconArrowUp />
											</button>
											<button
												v-if="index != listDepartment.length - 1"
												v-on:click="fnDepartmentSort('down', department, index)"
											>
												<IconArrowDown />
											</button>
										</td>
										<td>
											<button class="mr-5" v-on:click="fnUpdateDepartment(JSON.stringify(department))">
												<IconModify />
											</button>
											<button v-on:click="fnDeleteDepartment(department)"><IconTrash /></button>
										</td>
									</tr>
									<tr v-if="listDepartment.length == 0">
										<td colspan="5">등록된 데이터가 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loadingDepartment" />
			<ModalConfirm
				v-if="confirmMessageDepartment"
				dynamicId="modalConfirm"
				:msg="confirmMessageDepartment"
				@modalClose="confirmMessageDepartment = ''"
				@exYes="fnDeleteDepartmentComplete"
			/>
		</section>

		<section>
			<h2>스케줄상태 관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap text-right">
						<button v-on:click="flagSettingStatusForm = true"><IconPlus /> 상태추가</button>

						<SettingStatusForm
							ref="refSettingStatusForm"
							v-if="flagSettingStatusForm"
							@insertStatusComplete="fnInsertStatusComplete"
							@modalClose="flagSettingStatusForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>

					<div class="item-wrap">
						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="120px" />
									<col width="120px" />
									<col width="80px" />
									<col width="100px" />
									<col width="100px" />
								</colgroup>
								<thead>
									<tr>
										<th>상태명</th>
										<th>배경색상</th>
										<th>글씨색상</th>
										<th>사용여부</th>
										<th>순서</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(status, index) in listStatus">
										<td>{{ status.name }}</td>
										<td>
											<span class="color" v-bind:style="{ backgroundColor: status.background_color }">{{
												status.background_color
											}}</span>
										</td>
										<td>
											<span class="color" v-bind:style="{ backgroundColor: status.color }">{{ status.color }}</span>
										</td>
										<td>{{ status.use_yn }}</td>
										<td>
											<button
												v-if="index != 0"
												v-bind:class="index != listStatus.length - 1 ? 'mr-5' : ''"
												v-on:click="fnStatusSort('up', status, index)"
											>
												<IconArrowUp />
											</button>
											<button v-if="index != listStatus.length - 1" v-on:click="fnStatusSort('down', status, index)">
												<IconArrowDown />
											</button>
										</td>
										<td>
											<button class="mr-5" v-on:click="fnUpdateStatus(JSON.stringify(status))">
												<IconModify />
											</button>
											<button v-on:click="fnDeleteStatus(status)"><IconTrash /></button>
										</td>
									</tr>
									<tr v-if="listStatus.length == 0">
										<td colspan="5">등록된 데이터가 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loadingStatus" />
			<ModalConfirm
				v-if="confirmMessageStatus"
				dynamicId="modalConfirm"
				:msg="confirmMessageStatus"
				@modalClose="confirmMessageStatus = ''"
				@exYes="fnDeleteStatusComplete"
			/>
		</section>
	</div>
</template>

<style scoped>
.operation-schedule-wrap {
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

			.section-column {
				flex: 1 1 0;

				padding: 10px;

				.item-wrap {
					margin: 10px 0 0 0;
					padding: 10px;
					min-height: 320px;
					height: 320px;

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
							}

							td .color {
								display: inline-block;
								padding: 1px 10px;

								width: 70px;

								vertical-align: middle;

								border: 1px solid #000;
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

					.flex {
						display: flex;

						.flex-section {
							flex: 1 1 0;
						}
					}
				}
			}

			.input {
				flex: none;
				width: 320px;
			}
		}
	}
}
</style>
