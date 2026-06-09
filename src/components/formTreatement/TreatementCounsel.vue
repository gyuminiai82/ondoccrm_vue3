<script setup>
import { ref, onMounted, inject, watch } from 'vue';
import { settingStore } from '@/stores/setting';
import SearchTreatementItem from '../formTreatement/SearchTreatementItem.vue';
import { treatementCounselStore } from '@/stores/treatementCounsel';
import TableCounsel from './TableCounsel.vue';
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
const storeTreatementCounsel = treatementCounselStore();

const action = ref('insert');

const refTableCounsel = ref();
const refSearchTreatementItem = ref();
const flagSearchTreatementItem = ref(false);
const itemKeyword = ref('');
const arrTreatementItemSearch = ref([]);

const loading = ref(false);
const confirmMessage = ref();

const formTreatementCounsel = ref({
	counsel_idx: '',
	operation_schedule_idx: '',
	counsel_date: today.format('YYYY-MM-DD'),
	ptno: '',
	item_arr: [],
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
	counsel_memo: '',
});

const defaultTreatementCounsel = ref({
	counsel_idx: '',
	operation_schedule_idx: '',
	counsel_date: today.format('YYYY-MM-DD'),
	ptno: '',
	item_arr: [],
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
	counsel_memo: '',
});

onMounted(() => {
	formTreatementCounsel.value.ptno = propPtno.ptno;
	defaultTreatementCounsel.value.ptno = propPtno.ptno;
	formTreatementCounsel.value.operation_schedule_idx = propPtno.operation_schedule_idx;
	defaultTreatementCounsel.value.operation_schedule_idx = propPtno.operation_schedule_idx;
});

watch(
	() => propPtno.ptno,
	data => {
		formTreatementCounsel.value.ptno = propPtno.ptno;
		defaultTreatementCounsel.value.ptno = propPtno.ptno;
	}
);
watch(
	() => propPtno.operation_schedule_idx,
	data => {
		formTreatementCounsel.value.operation_schedule_idx = propPtno.operation_schedule_idx;
		defaultTreatementCounsel.value.operation_schedule_idx = propPtno.operation_schedule_idx;
	}
);

const fnInit = () => {
	action.value = 'insert';

	formTreatementCounsel.value = { ...defaultTreatementCounsel.value };
	arrTreatementItemSearch.value = [];

	refTableCounsel.value.fnSelectCancel();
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
	arrTreatementItemSearch.value.push(obj);

	itemKeyword.value = '';
	flagSearchTreatementItem.value = false;
};

const fnTreatementItemRemove = idx => {
	arrTreatementItemSearch.value.splice(idx, 1);
};

const fnInsertTreatementCounsel = () => {
	if (formTreatementCounsel.value.counsel_memo.length == 0) {
		emit('alertMessage', '상담메모 내역을 입력하세요.');

		return;
	}
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-counsel-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formTreatementCounsel.value.item_arr = arrTemp;

	let tempObj = { ...formTreatementCounsel.value };

	tempObj.counsel_date = tempObj.counsel_date.replaceAll('-', '');

	loading.value = true;
	storeTreatementCounsel
		.insertTreatementCounsel(tempObj)
		.then(data => {
			fnInit();

			refTableCounsel.value.fnTreatementCounsel();
			emit('refresh', { type: 'counsel' });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnUpdateTreatementCounsel = () => {
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-counsel-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formTreatementCounsel.value.item_arr = arrTemp;

	let tempObj = { ...formTreatementCounsel.value };

	tempObj.counsel_date = tempObj.counsel_date.replaceAll('-', '');

	loading.value = true;
	storeTreatementCounsel
		.updateTreatementCounsel(tempObj)
		.then(data => {
			fnInit();

			refTableCounsel.value.fnTreatementCounsel();
			emit('refresh', { type: 'counsel' });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnDeleteTreatementCounsel = () => {
	confirmMessage.value = '삭제하시겠습니까?';
};

const fnDeleteTreatementCounselExec = () => {
	confirmMessage.value = '';

	loading.value = true;
	storeTreatementCounsel
		.deleteTreatementCounsel(formTreatementCounsel.value)
		.then(data => {
			fnInit();

			refTableCounsel.value.fnTreatementCounsel();
			emit('refresh', { type: 'counsel' });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnSelectCounsel = obj => {
	action.value = 'update';

	let tempObj = { ...obj };

	tempObj.counsel_date = stringUtil.toDashDate(tempObj.counsel_date);

	formTreatementCounsel.value = { ...tempObj };

	arrTreatementItemSearch.value = [];

	//진료항목 삽입
	if (obj.item_arr) {
		JSON.parse(obj.item_arr).forEach(temp => {
			arrTreatementItemSearch.value.push(temp);
		});
	}
};

//예약에서 선택한 접수자/상담자/담당의 가져옴
const fnCheckId = obj => {
	arrTreatementItemSearch.value = [];
	let item = obj.item_arr;

	item.forEach((obj, index) => {
		fnSelectItem(obj);
	});
	formTreatementCounsel.value = {
		...formTreatementCounsel.value,
		...{ receptionist_id: obj.receptionist_id, counselor_id: obj.counselor_id, therapist_id: obj.therapist_id, doctor_id: obj.doctor_id },
	};
};

const emit = defineEmits(['refresh', 'alertMessage']);
defineExpose({ fnCheckId });
</script>

<template>
	<div class="treatement-counsel-wrap">
		<div class="block-flex">
			<div class="block-column column-left">
				<div class="block-row">
					<span class="input-item">
						<label for="name">상담일자</label>
						<input type="date" id="name" autocomplete="off" v-model="formTreatementCounsel.counsel_date" />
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
										<button v-on:click="fnTreatementItemRemove(index)">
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
				<div class="block-row">
					<span class="select-item">
						<label for="receptionist">접수자</label>
						<select name="receptionist" id="receptionist" v-model="formTreatementCounsel.receptionist_id">
							<option value="" selected>선택안함</option>
							<option v-for="receptionist in storeSetting.receptionistList"
								v-bind:value="receptionist.xur_id">
								{{ receptionist.xur_name }}
							</option>
						</select>
					</span>
					<span class="select-item">
						<label for="counselor">상담자</label>
						<select name="counselor" id="counselor" v-model="formTreatementCounsel.counselor_id">
							<option value="" selected>선택안함</option>
							<option v-for="counselor in storeSetting.counselorList" v-bind:value="counselor.xur_id">
								{{ counselor.xur_name }}
							</option>
						</select>
					</span>
					<span class="select-item">
						<label for="therapist">치료사</label>
						<select name="therapist" id="therapist" v-model="formTreatementCounsel.therapist_id">
							<option value="" selected>선택안함</option>
							<option v-for="therapist in storeSetting.therapistList" v-bind:value="therapist.xur_id">
								{{ therapist.xur_name }}
							</option>
						</select>
					</span>
					<span class="select-item">
						<label for="doctor">담당의</label>
						<select name="doctor" id="doctor" v-model="formTreatementCounsel.doctor_id">
							<option value="" selected>선택안함</option>
							<option v-for="doctor in storeSetting.doctorList" v-bind:value="doctor.bdt_license">
								{{ doctor.bdt_docname }}
							</option>
						</select>
					</span>
				</div>
				<div class="block-row">
					<h3>
						<label for="counsel_memo">상담메모</label>
					</h3>
					<textarea name="counsel_memo" id="counsel_memo"
						v-model="formTreatementCounsel.counsel_memo"></textarea>
				</div>
				<div class="btn-wrap">
					<button class="active" v-on:click="fnInsertTreatementCounsel"
						v-if="action == 'insert'">등록저장</button>
					<button class="active" v-on:click="fnDeleteTreatementCounsel"
						v-if="action == 'update'">삭제하기</button>
					<button class="active" v-on:click="fnUpdateTreatementCounsel"
						v-if="action == 'update'">수정저장</button>
					<button v-on:click="fnInit">초기화</button>
				</div>
			</div>
		</div>

		<div class="block-row">
			<div class="scroll-wrap">
				<TableCounsel ref="refTableCounsel" :ptno="ptno" @selectItem="fnSelectCounsel" />
			</div>
		</div>

		<Loading v-if="loading" />

		<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnDeleteTreatementCounselExec" />
	</div>
</template>

<style scoped>
.treatement-counsel-wrap {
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
				}

				tr {
					height: 33px;
				}
			}
		}
	}
}
</style>
