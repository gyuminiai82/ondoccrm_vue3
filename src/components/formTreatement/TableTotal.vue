<script setup>
import { ref, onMounted, onUnmounted, inject, watch } from 'vue';
import { settingStore } from '@/stores/setting';
import { operationScheduleStore } from '@/stores/operationSchedule';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import Loading from '../common/Loading.vue';
const propPtno = defineProps({
	ptno: String,
});

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSetting = settingStore();
const storeOperationSchedule = operationScheduleStore();
const listTotal = ref([]);
let tempArrTotal = [];
const confirmMessage = ref('');
const loading = ref(false);

onMounted(() => {
	fnTotal();
});

watch(
	() => propPtno.ptno,
	data => {
		fnTotal();
	}
);

const fnSelectItem = (obj, event) => {
	if(obj.del_yn == 'N' && obj.gubun.trim() == 'reserve') {
		loading.value = true;
		storeOperationSchedule
			.getOperationSchedule(obj.idx)
			.then(data => {
				emit('selectReserveItem', data);
			})
			.finally(() => {
				loading.value = false;
			});
	}
};

let restore = '';
const fnResoreItem = (obj, event) => {
	restore = obj;
	if(obj.del_yn == 'Y' && obj.gubun.trim() == 'reserve') {
		confirmMessage.value = '삭제된 예약을 복구하시겠습니까?';
	}
};

const fnRestoreItemComplete = () => {
	loading.value = true;
		storeOperationSchedule
			.countOperationSchedule({
				department_idx: Number(restore.department_idx),
				department_number: Number(restore.department_number),
				schedule_date: restore.date,
				schedule_time: restore.time
			})
			.then(data => {
				if(data == 0) {
					storeOperationSchedule
						.restoreOperationSchedule({idx: restore.idx})
						.then(data => {
							fnTotal();
							emit('alertMessage', '복구가 완료되었습니다.');
						})
						.catch(error => {
							emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
						})
						.finally(() => {
							loading.value = false;
						});
				} else {
					emit('alertMessage', '복구 예정일시에 다른 예약이 있습니다. <br>복구를 할 수 없습니다.');
				}
			})
			.finally(() => {
				loading.value = false;
			});
	confirmMessage.value = '';
};

const fnTotal = () => {
	if (!propPtno.ptno) return;

	loading.value = true;
	storeOperationSchedule
		.getTotalList(propPtno.ptno)
		.then(data => {
			listTotal.value = tempArrTotal = data;

			actionSearch('reserve');
		})
		.finally(() => {
			loading.value = false;
		});
};

const actionSearch = name => {
	let arrTemp = tempArrTotal;
	let search = new RegExp(name, 'i');

	listTotal.value = arrTemp.filter(elem => {
		return search.test(elem.gubun);
	});
};

const emit = defineEmits(['selectReserveItem', 'alertMessage']);
defineExpose({ fnTotal, actionSearch });
</script>

<template>
	<div class="scroll-wrap table-total-wrap">
		<table>
			<colgroup>
				<col width="80px" />
				<col width="90px" />
				<col width="50px" />
				<col width="120px" />
				<col width="160px" />
				<col width="80px" />
				<col width="80px" />
				<col width="80px" />
				<col width="80px" />
				<col width="*" />
			</colgroup>
			<thead>
				<tr>
					<th>구분</th>
					<th>일자</th>
					<th>시간</th>
					<th>부서</th>
					<th>진료항목</th>
					<th>접수자</th>
					<th>상담자</th>
					<th>치료사</th>
					<th>담당의</th>
					<th>메모</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="total in listTotal" @contextmenu.prevent="fnResoreItem(total, $event)" v-on:dblclick="fnSelectItem(total, $event)" :class="{ 'del_item': total.del_yn == 'Y' }">
					<td>{{ stringUtil.toGubun(total.gubun) }} {{ total.del_yn == 'Y' ? '삭제' : '완료' }}</td>
					<td>{{ stringUtil.toDate(total.date) }}</td>
					<td>{{ stringUtil.toTime(total.time) }}</td>
					<td>
						<span v-if="parseInt(total.department_idx)">
							{{ util.toDepartment(storeSetting.departmentCate, parseInt(total.department_idx)) }} >
							{{ parseInt(total.department_number) }}
						</span>
					</td>
					<td>
						<div v-if="total.item_arr" v-for="item in JSON.parse(total.item_arr)">
							{{ item.item_name }} - {{ item.item_detail_name }}
						</div>
					</td>
					<td>{{ stringUtil.toIdName(total.receptionist_id, 'xur_id', storeSetting.receptionistList).xur_name
						}}</td>
					<td>{{ stringUtil.toIdName(total.counselor_id, 'xur_id', storeSetting.counselorList).xur_name }}
					</td>
					<td>{{ stringUtil.toIdName(total.therapist_id, 'xur_id', storeSetting.therapistList).xur_name }}
					</td>
					<td>{{ stringUtil.toIdName(total.doctor_id, 'bdt_license', storeSetting.doctorList).bdt_docname }}
					</td>
					<td>
						<span v-if="total.del_yn == 'Y'">{{ total.cancel_memo }}</span>
						<span v-if="total.del_yn == 'N'">{{ total.memo }}</span>
					</td>
				</tr>
				<tr v-if="listTotal.length == 0">
					<td colspan="10">등록된 데이터가 없습니다.</td>
				</tr>
			</tbody>
		</table>

		<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnRestoreItemComplete" />

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.table-total-wrap {
	position: relative;

	table {
		width: 1300px;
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
				text-align: center;
				border-right: 1px solid #000;
				border-bottom: 1px solid #000;
			}

			&.del_item {
				color: #8f8d8d;
				background-color: #f5f5f5;
			}

			&:hover {
				background-color: #e9e9e9;
			}
		}
	}
}

.scroll-wrap {
		height: 200px;
		overflow: auto;
}
</style>
