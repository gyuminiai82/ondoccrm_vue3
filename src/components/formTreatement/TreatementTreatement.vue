<script setup>
import { ref, onMounted, inject, watch } from 'vue';
import { settingStore } from '@/stores/setting';
import { treatementStore } from '@/stores/treatement';
import SearchTreatementItem from '../formTreatement/SearchTreatementItem.vue';
import { treatementPaymentStore } from '@/stores/treatementPayment';
import TableTreatement from './TableTreatement.vue';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import Loading from '../common/Loading.vue';
import IconX from '@/components/icons/IconX.vue';
import dayjs from 'dayjs';
const propPtno = defineProps({
	operation_schedule_idx: String,
	ptno: String,
});

const util = inject('util');
const stringUtil = inject('stringUtil');

const today = dayjs();

const storeSetting = settingStore();
const storeTreatementPayment = treatementPaymentStore();
const storeTreatement = treatementStore();

const action = ref('insert');

const refTableTreatement = ref();
const refSearchTreatementItem = ref();
const flagSearchTreatementItem = ref(false);
const itemKeyword = ref('');
const arrTreatementItemSearch = ref([]);

const loading = ref(false);
const confirmMessage = ref();

const formTreatementTreatement = ref({
	operation_schedule_idx: '',
	treatement_date: today.format('YYYY-MM-DD'),
	ptno: '',
	item_arr: [],
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
	treatement_memo: '',
});

const defaultTreatementTreatement = ref({
	operation_schedule_idx: '',
	treatement_date: today.format('YYYY-MM-DD'),
	ptno: '',
	item_arr: [],
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
	treatement_memo: '',
});

const arrPaymentDetailItem = ref([]);

onMounted(() => {
	formTreatementTreatement.value.ptno = propPtno.ptno;
	defaultTreatementTreatement.value.ptno = propPtno.ptno;
	formTreatementTreatement.value.operation_schedule_idx = propPtno.operation_schedule_idx;
	defaultTreatementTreatement.value.operation_schedule_idx = propPtno.operation_schedule_idx;

	fnTreatement();
});

watch(
	() => propPtno.ptno,
	data => {
		formTreatementTreatement.value.ptno = propPtno.ptno;
		defaultTreatementTreatement.value.ptno = propPtno.ptno;
	}
);
watch(
	() => propPtno.operation_schedule_idx,
	data => {
		formTreatementTreatement.value.operation_schedule_idx = propPtno.operation_schedule_idx;
		defaultTreatementTreatement.value.operation_schedule_idx = propPtno.operation_schedule_idx;
	}
);

const fnInit = () => {
	action.value = 'insert';

	formTreatementTreatement.value = { ...defaultTreatementTreatement.value };
	arrTreatementItemSearch.value = [];

	refTableTreatement.value.fnSelectCancel();

	fnTreatement();
};

const fnTreatement = () => {
	storeTreatementPayment
		.getTreatementPaymentDetailItemList({ ptno: propPtno.ptno })
		.then(data => {
			arrPaymentDetailItem.value = data;
		})
		.finally(() => { });
};

const fnTreatementItemSearch = e => {
	let ele = e.target;

	if (ele.value) {
		if (flagSearchTreatementItem.value == false) {
			flagSearchTreatementItem.value = true;

			setTimeout(() => {
				refSearchTreatementItem.value.actionSearch(ele.value);
			}, 1);
		} else {
			refSearchTreatementItem.value.actionSearch(ele.value);
		}
	} else {
		flagSearchTreatementItem.value = true;

		setTimeout(() => {
			refSearchTreatementItem.value.actionSearch(ele.value);
		}, 1);
	}
};

const fnSelectItem = obj => {
	obj.payment_detail_idx = '';
	arrTreatementItemSearch.value.push(obj);

	itemKeyword.value = '';
	flagSearchTreatementItem.value = false;
};

const fnTreatementItemRemove = (item, index) => {
	let tempItem = arrTreatementItemSearch.value[index];

	let sunamItem = arrPaymentDetailItem.value.find(obj => {
		return obj.payment_detail_idx == tempItem.payment_detail_idx;
	});

	if (sunamItem) sunamItem.item_complete_count--;

	arrTreatementItemSearch.value.splice(index, 1);
};

const fnInsertTreatement = () => {
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-treatement-wrap table tbody tr.treatement-item');

	if (arrTempTr.length == 0) {
		emit('alertMessage', '진료항목 내역이 없습니다.');

		return;
	}

	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formTreatementTreatement.value.item_arr = arrTemp;

	let tempObj = { ...formTreatementTreatement.value };

	tempObj.treatement_date = tempObj.treatement_date.replaceAll('-', '');

	loading.value = true;
	storeTreatement
		.insertTreatement(tempObj)
		.then(data => {
			fnInit();

			refTableTreatement.value.fnTreatement();
			emit('refresh', { type: 'treatement' });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnUpdateTreatement = () => {
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-treatement-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formTreatementTreatement.value.item_arr = arrTemp;

	let tempObj = { ...formTreatementTreatement.value };

	tempObj.treatement_date = tempObj.treatement_date.replaceAll('-', '');

	loading.value = true;
	storeTreatement
		.updateTreatement(tempObj)
		.then(data => {
			fnInit();

			refTableTreatement.value.fnTreatement();
			emit('refresh', { type: 'treatement' });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnDeleteTreatement = () => {
	confirmMessage.value = '삭제하시겠습니까?';
};

const fnDeleteTreatementExec = () => {
	confirmMessage.value = '';

	loading.value = true;
	storeTreatement
		.deleteTreatement(formTreatementTreatement.value)
		.then(data => {
			fnInit();

			refTableTreatement.value.fnTreatement();
			emit('refresh', { type: 'treatement' });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnSelectTreatement = obj => {
	action.value = 'update';

	let tempObj = { ...obj };

	tempObj.treatement_date = stringUtil.toDashDate(tempObj.treatement_date);

	formTreatementTreatement.value = { ...tempObj };

	arrTreatementItemSearch.value = [];

	//진료항목 삽입
	if (obj.item_arr) {
		JSON.parse(obj.item_arr).forEach(temp => {
			arrTreatementItemSearch.value.push(temp);
		});
	}

	fnTreatement();
};

const fnSelectPaymentItem = (obj, index) => {
	formTreatementTreatement.value = {
		...formTreatementTreatement.value,
		...{ receptionist_id: obj.receptionist_id, counselor_id: obj.counselor_id, doctor_id: obj.doctor_id },
	};

	let tempObj = {
		payment_detail_idx: obj.payment_detail_idx,
		item_idx: obj.item_idx,
		item_name: obj.item_name,
		item_detail_idx: obj.item_detail_idx,
		item_detail_name: obj.item_name_detail,
	};

	if (obj.item_count - obj.item_complete_count > 0) {
		obj.item_complete_count++;
		arrTreatementItemSearch.value.push(tempObj);
	}

	//arrPaymentDetailItem.value.splice(index, 1)
};

//예약에서 선택한 접수자/상담자/담당의 가져옴
const fnCheckId = obj => {
	formTreatementTreatement.value = {
		...formTreatementTreatement.value,
		...{ receptionist_id: obj.receptionist_id, counselor_id: obj.counselor_id, therapist_id: obj.therapist_id, doctor_id: obj.doctor_id },
	};
};

const emit = defineEmits(['refresh', 'alertMessage']);
defineExpose({ fnCheckId });
</script>

<template>
	<div class="treatement-treatement-wrap">
		<div class="block-flex">
			<div class="block-column column-left">
				<div class="block-row">
					<span class="input-item">
						<label for="name">진료일자</label>
						<input type="date" id="name" autocomplete="off"
							v-model="formTreatementTreatement.treatement_date" />
					</span>

					<span class="input-item treatement-item">
						<SearchTreatementItem ref="refSearchTreatementItem" v-if="flagSearchTreatementItem"
							@modalClose="flagSearchTreatementItem = false" @selectItem="fnSelectItem" />

						<label for="treatement_item">진료항목</label>
						<input type="text" id="treatement_item" name="treatement_item" autocomplete="off"
							v-model="itemKeyword" @keyup="fnTreatementItemSearch" @focus="fnTreatementItemSearch" />
					</span>
				</div>

				<div class="block-row">
					<div class="scroll-wrap">
						<table>
							<colgroup>
								<col width="150px" />
								<col width="*" />
								<col width="40px" />
							</colgroup>
							<thead>
								<tr>
									<th>항목(대)</th>
									<th>항목(소)</th>
									<th>관리</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="(item, index) in arrTreatementItemSearch" class="treatement-item">
									<td>
										{{ item.item_name }}
										<input type="hidden" name="item"
											v-bind:value="encodeURI(JSON.stringify(item))" />
									</td>
									<td>{{ item.item_detail_name }}</td>
									<td>
										<button v-on:click="fnTreatementItemRemove(item, index)">
											<IconX />
										</button>
									</td>
								</tr>
								<tr v-if="arrTreatementItemSearch.length == 0">
									<td colspan="3">등록된 진료항목이 없습니다.</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</div>
			<div class="block-column column-right">
				<div class="block-row flex">
					<label for="payment_list">수납항목</label>
					<div class="flex-1 item-wrap">
						<button v-for="(item, index) in arrPaymentDetailItem"
							v-on:click="fnSelectPaymentItem(item, index)">
							{{ item.item_name }} - {{ item.item_name_detail }}
							<span class="count">({{ item.item_count - item.item_complete_count }})</span>
						</button>
					</div>
				</div>
				<hr />
				<div class="block-row">
					<span class="select-item">
						<label for="receptionist">접수자</label>
						<select name="receptionist" id="receptionist"
							v-model="formTreatementTreatement.receptionist_id">
							<option value="" selected>선택안함</option>
							<option v-for="receptionist in storeSetting.receptionistList"
								v-bind:value="receptionist.xur_id">
								{{ receptionist.xur_name }}
							</option>
						</select>
					</span>
					<span class="select-item">
						<label for="counselor">상담자</label>
						<select name="counselor" id="counselor" v-model="formTreatementTreatement.counselor_id">
							<option value="" selected>선택안함</option>
							<option v-for="counselor in storeSetting.counselorList" v-bind:value="counselor.xur_id">
								{{ counselor.xur_name }}
							</option>
						</select>
					</span>
					<span class="select-item">
						<label for="therapist">치료사</label>
						<select name="therapist" id="therapist" v-model="formTreatementTreatement.therapist_id">
							<option value="" selected>선택안함</option>
							<option v-for="therapist in storeSetting.therapistList" v-bind:value="therapist.xur_id">
								{{ therapist.xur_name }}
							</option>
						</select>
					</span>
					<span class="select-item">
						<label for="doctor">담당의</label>
						<select name="doctor" id="doctor" v-model="formTreatementTreatement.doctor_id">
							<option value="" selected>선택안함</option>
							<option v-for="doctor in storeSetting.doctorList" v-bind:value="doctor.bdt_license">
								{{ doctor.bdt_docname }}
							</option>
						</select>
					</span>
				</div>
				<div class="block-row">
					<h3>
						<label for="treatement_memo">진료메모</label>
					</h3>
					<textarea name="treatement_memo" id="treatement_memo"
						v-model="formTreatementTreatement.treatement_memo"></textarea>
				</div>
				<div class="btn-wrap">
					<button class="active" v-on:click="fnInsertTreatement" v-if="action == 'insert'">등록저장</button>
					<button class="active" v-on:click="fnDeleteTreatement" v-if="action == 'update'">삭제하기</button>
					<button class="active" v-on:click="fnUpdateTreatement" v-if="action == 'update'">수정저장</button>
					<button v-on:click="fnInit">초기화</button>
				</div>
			</div>
		</div>

		<div class="block-row">
			<div class="scroll-wrap">
				<TableTreatement ref="refTableTreatement" :ptno="ptno" @selectItem="fnSelectTreatement" />
			</div>
		</div>

		<Loading v-if="loading" />

		<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnDeleteTreatementExec" />
	</div>
</template>

<style scoped>
.treatement-treatement-wrap {
	position: relative;

	.block-flex {
		display: flex;

		.treatement-item {
			position: relative;

			input {
				height: 26px;
			}
		}

		.block-column {
			padding: 5px;
			border: 1px solid #ccc;
			border-radius: 5px;

			hr {
				margin: 0;
				height: 1px;
				padding: 0;
				border: 0;

				background-color: #000;
			}

			&.column-left {
				flex: none;
				width: 350px;
				margin-right: 5px;
			}

			&.column-right {
				flex: 1 1 0;
				margin-left: 5px;
			}

			.block-row {
				.scroll-wrap {
					height: 198px;
				}
			}

			.btn-wrap {
				text-align: right;

				button {
					width: 100px;
					height: 34px;
					margin: 0 5px;
				}
			}
		}
	}

	.block-row {
		h3 {
			margin: 0;
		}

		margin: 2px 0;
		padding: 5px;

		label {
			display: inline-block;
			width: 60px;
		}

		button {
			margin-right: 5px;
			background-color: #fff;
		}

		.input-item {
			display: inline-block;

			width: 164px;

			label {
				display: inline-block;
				width: 60px;
			}

			input {
				width: 100px;
			}
		}

		.select-item {
			display: inline-block;

			width: 152px;

			label {
				display: inline-block;
				width: 50px;
			}

			select {
				width: 90px;
			}
		}

		textarea {
			width: 100%;
			height: 100px;

			resize: none;

			&:focus {
				outline: none;
			}
		}

		.scroll-wrap {
			height: 315px;
			overflow-y: auto;

			table {
				width: 100%;
				border-collapse: separate;
				border-spacing: 0;

				border-left: 1px solid #000;

				thead {
					tr {
						th {
							position: sticky;
							background-color: #efefef;
							top: 0;
							z-index: 1;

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

						button {
							display: flex;
							margin: 0 auto;
							height: auto;

							align-items: center;
							padding: 0;
							border: 1px solid #000;

							background-color: #fff;
							cursor: pointer;
						}
					}

					&.active {
						background-color: rgb(218, 218, 218);
					}
				}

				tr {
					height: 33px;
				}
			}
		}
	}
}

.flex {
	display: flex !important;
	align-items: center;
}

.flex-1 {
	flex: 1 1 0;
	display: flex;
	align-items: center;
}
</style>
