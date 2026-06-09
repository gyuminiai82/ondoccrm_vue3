<script setup>
import { ref, onMounted, inject, watch } from 'vue';
import { settingStore } from '@/stores/setting';
import { commonStore } from '@/stores/common';
import { treatementCounselStore } from '@/stores/treatementCounsel';
import { treatementPaymentStore } from '@/stores/treatementPayment';
import { treatementStore } from '@/stores/treatement';
import SearchTreatementItem from '../formTreatement/SearchTreatementItem.vue';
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
const storeCommon = commonStore();
const storeTreatementPayment = treatementPaymentStore();
const storeTreatementCounsel = treatementCounselStore();
const storeTreatement = treatementStore();

const flagSearchTreatementItem = ref(false);
const refSearchTreatementItem = ref();
const itemKeyword = ref('');
const arrTodayCounselItem = ref([]);
const arrTreatementItem = ref([]);

const refDetailChargePrice = ref();
const refDetailSalePrice = ref();
const refDetailSaleAfterPrice = ref();

const refChargePrice = ref();
const refSalePrice = ref();
const refSaleAfterPrice = ref();
const refPaymentPrice = ref();
const refUnpaidPrice = ref();

const loading = ref(false);
const confirmMessage = ref();

const paymentDetailAction = ref('insert');
const paymentAction = ref('insert');
const displayPaymentDate = ref(today.format('YYYY-MM-DD'));

const formPaymentDetail = ref({
	payment_date: '',
	ptno: '',
	item_idx: '',
	item_name: '',
	item_detail_idx: '',
	item_name_detail: '',
	item_count: '1',
	item_complete_count: '0',
	treatement_item_idx: '0',
	tax_yn: 'N',
	charge_price: '0',
	sale_price: '0',
	sale_after_price: '0',
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
});
const defaultPaymentDetail = {
	payment_date: '',
	ptno: '',
	item_idx: '',
	item_name: '',
	item_detail_idx: '',
	item_name_detail: '',
	item_count: '1',
	item_complete_count: '0',
	treatement_item_idx: '0',
	tax_yn: 'N',
	charge_price: '0',
	sale_price: '0',
	sale_after_price: '0',
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
};

const formPayment = ref({
	operation_schedule_idx: '',
	payment_date: '',
	ptno: '',
	detail_arr: [],
	charge_price: '0',
	sale_price: '0',
	sale_after_price: '',
	payment_price: '0',
	unpaid_price: '0',
	card_price: '0',
	card_gubun: '',
	card_installment_period: '0',
	payment_memo: '',
	status: '',
	cash_price: '0',
	cash_transfer_price: '0',
	cash_receipt_price: '0',
	cash_receipt_yn: '',
	detail_arr: '',
});

const defaultPayment = {
	operation_schedule_idx: '',
	payment_date: '',
	ptno: '',
	detail_arr: [],
	charge_price: '0',
	sale_price: '0',
	sale_after_price: '',
	payment_price: '0',
	unpaid_price: '0',
	card_price: '0',
	card_gubun: '',
	card_installment_period: '0',
	payment_memo: '',
	status: '',
	cash_price: '0',
	cash_transfer_price: '0',
	cash_receipt_price: '0',
	cash_receipt_yn: '',
	detail_arr: '',
};

const arrPaymentDetail = ref([]);
const arrPayment = ref([]);

onMounted(() => {
	fnTreatementPayment();
	fnTreatementCounsel();
	fnTreatement();

	formPayment.value.ptno = propPtno.ptno;
	defaultPayment.ptno = propPtno.ptno;
	formPayment.value.operation_schedule_idx = propPtno.operation_schedule_idx;
	defaultPayment.operation_schedule_idx = propPtno.operation_schedule_idx;

	formPaymentDetail.value.ptno = propPtno.ptno;
	defaultPaymentDetail.ptno = propPtno.ptno;
});

const fnTreatementPayment = () => {
	if (!propPtno.ptno) return;
	loading.value = true;
	storeTreatementPayment
		.getTreatementPaymentList({ ptno: propPtno.ptno })
		.then(data => {
			arrPayment.value = data;
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnTreatementCounsel = () => {
	storeTreatementCounsel
		.getTreatementCounselList({ ptno: propPtno.ptno, counsel_date: today.format('YYYYMMDD') })
		.then(data => {
			data.forEach(obj => {
				let objItem = JSON.parse(obj.item_arr);

				objItem.forEach(tempItemObj => {
					arrTodayCounselItem.value.push({
						...tempItemObj,
						...{ receptionist_id: obj.receptionist_id, counselor_id: obj.counselor_id, therapist_id: obj.therapist_id, doctor_id: obj.doctor_id },
					});
				});
			});
		})
		.finally(() => { });
};

const fnTreatement = () => {
	arrTreatementItem.value = [];
	storeTreatement
		.getTreatementPaymentItemList({ ptno: propPtno.ptno })
		.then(data => {
			data.forEach(obj => {
				if (!obj.payment_detail_idx == '0') arrTreatementItem.value.push(obj);
			});
		})
		.finally(() => { });
};

const fnTreatementItemSearchReset = e => {
	//세부내역 수정시에는 진료항목은 수정 못하도록 막음
	if (paymentDetailAction.value == 'update') return;

	itemKeyword.value = '';

	fnTreatementItemSearch(e);
};

const fnTreatementItemSearch = e => {
	let ele = e.target;

	//세부내역 수정시에는 진료항목은 수정 못하도록 막음
	if (paymentDetailAction.value == 'update') return;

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
	console.log(obj)
	let tempObj = formPaymentDetail.value;

	formPaymentDetail.value = { ...defaultPaymentDetail };

	if (obj.receptionist_id) formPaymentDetail.value.receptionist_id = obj.receptionist_id;
	if (obj.counselor_id) formPaymentDetail.value.counselor_id = obj.counselor_id;
	if (obj.doctor_id) formPaymentDetail.value.doctor_id = obj.doctor_id;
	if (obj.therapist_id) formPaymentDetail.value.therapist_id = obj.therapist_id;

	formPaymentDetail.value.item_idx = obj.item_idx;
	formPaymentDetail.value.item_name = obj.item_name;
	formPaymentDetail.value.item_detail_idx = obj.item_detail_idx;
	formPaymentDetail.value.item_name_detail = obj.item_detail_name;
	formPaymentDetail.value.charge_price = obj.price;
	formPaymentDetail.value.sale_price = obj.sale_price;
	formPaymentDetail.value.sale_after_price = String(obj.price - obj.sale_price);
	formPaymentDetail.value.item_count = obj.item_count;

	itemKeyword.value = obj.item_name + '-' + obj.item_detail_name;

	flagSearchTreatementItem.value = false;
};

const fnSelectItemPayment = obj => {
	console.log(obj);
	formPaymentDetail.value = { ...defaultPaymentDetail };

	formPaymentDetail.value.receptionist_id = obj.receptionist_id;
	formPaymentDetail.value.counselor_id = obj.counselor_id;
	formPaymentDetail.value.doctor_id = obj.doctor_id;
	formPaymentDetail.value.therapist_id = obj.therapist_id;

	formPaymentDetail.value.item_idx = obj.item_idx;
	formPaymentDetail.value.item_name = obj.item_name;
	formPaymentDetail.value.item_detail_idx = obj.item_detail_idx;
	formPaymentDetail.value.item_name_detail = obj.item_detail_name;
	formPaymentDetail.value.charge_price = obj.price;
	formPaymentDetail.value.sale_price = obj.sale_price;
	formPaymentDetail.value.sale_after_price = String(obj.price - obj.sale_price);
	formPaymentDetail.value.item_count = obj.item_count;
	formPaymentDetail.value.item_complete_count = '1';
	formPaymentDetail.value.treatement_item_idx = obj.treatement_item_idx;

	itemKeyword.value = obj.item_name + '-' + obj.item_detail_name;
};

const fnAddPaymentDetail = () => {
	if (formPaymentDetail.value.item_idx == '') {
		emit('alertMessage', '진료항목을 선택하세요.');
		return;
	}
	formPaymentDetail.value.item_count = String(formPaymentDetail.value.item_count);
	formPaymentDetail.value.payment_date = displayPaymentDate.value.replaceAll('-', '');
	formPaymentDetail.value.tax_yn = formPaymentDetail.value.tax_yn == true ? 'Y' : 'N';
	arrPaymentDetail.value.push({
		...formPaymentDetail.value,
		...{ action: 'insert', payment_idx: tempPaymentIdx, payment_detail_idx: '' },
	});

	formPaymentDetail.value = { ...defaultPaymentDetail };
	itemKeyword.value = '';

	fnCalPaymentDetail();
};

const fnUpdatePaymentDetail = () => {
	paymentDetailAction.value = 'insert';

	formPaymentDetail.value.item_count = String(formPaymentDetail.value.item_count);
	formPaymentDetail.value.payment_date = displayPaymentDate.value.replaceAll('-', '');
	formPaymentDetail.value.tax_yn = formPaymentDetail.value.tax_yn == true ? 'Y' : 'N';
	arrPaymentDetail.value[tempPaymentDetailIdx] = {
		...arrPaymentDetail.value[tempPaymentDetailIdx],
		...formPaymentDetail.value,
		...{ action: 'update' },
	};

	formPaymentDetail.value = { ...defaultPaymentDetail };
	itemKeyword.value = '';

	fnCalPaymentDetail();

	document.querySelectorAll('.payment-detail table tr').forEach(ele => {
		ele.classList.remove('active');
	});
};

let tempPaymentDetail = [];
const fnPaymentDetailRemove = (obj, idx) => {
	tempPaymentDetail.push({ ...obj, ...{ action: 'delete' } });
	arrPaymentDetail.value.splice(idx, 1);

	fnCalPaymentDetail();
};

const fnPaymentDetailInit = () => {
	paymentDetailAction.value = 'insert';
	formPaymentDetail.value = { ...defaultPaymentDetail };
	itemKeyword.value = '';

	document.querySelectorAll('.payment-detail table tr').forEach(ele => {
		ele.classList.remove('active');
	});
};

const fnPaymentInit = () => {
	paymentAction.value = 'insert';
	formPayment.value = { ...defaultPayment };

	fnPaymentDetailInit();

	arrPaymentDetail.value = [];

	if (document.querySelector('.payment .active')) document.querySelector('.payment .active').classList.remove('active');
};

const fnCalPaymentDetail = () => {
	let charge_price = 0;
	let sale_price = 0;
	let sale_after_price = 0;

	//횟수를 곱해서 계산했으나 제거함
	arrPaymentDetail.value.forEach(obj => {
		charge_price += Number(obj.charge_price);
		sale_price += Number(obj.sale_price);
		sale_after_price += Number(obj.sale_after_price);
	});

	// arrPaymentDetail.value.forEach(obj => {
	// 	charge_price += Number(obj.charge_price) * obj.item_count;
	// 	sale_price += Number(obj.sale_price) * obj.item_count;
	// 	sale_after_price += Number(obj.sale_after_price) * obj.item_count;
	// });

	formPayment.value.charge_price = charge_price;
	formPayment.value.sale_price = sale_price;
	formPayment.value.sale_after_price = sale_after_price;
	formPayment.value.payment_price = sale_after_price;

	formPayment.value.card_price = sale_after_price;
};

const fnNumberComma = (val) => {
	if (!isNaN(val)) return Number(val).toLocaleString()
	else return ''
}

const fnPaymentDetailCalculate = event => {
	if (event.target.id == 'detail-charge-price') formPaymentDetail.value.charge_price = event.target.value.replaceAll(',', '');
	if (event.target.id == 'detail-sale-price') formPaymentDetail.value.sale_price = event.target.value.replaceAll(',', '');
	if (event.target.id == 'detail-sael-after-price') formPaymentDetail.value.sale_after_price = event.target.value.replaceAll(',', '');

	formPaymentDetail.value.sale_after_price = String(formPaymentDetail.value.charge_price - formPaymentDetail.value.sale_price);
};

const fnPaymentCalculate = event => {
	if(!event.target.value) return

	if (event.target.id == 'card-price') {
		formPayment.value.card_price = event.target.value.replaceAll(',', '');

		formPayment.value.cash_price = formPayment.value.payment_price - formPayment.value.card_price;
		formPayment.value.cash_receipt_price = formPayment.value.cash_price;
	}
	if (event.target.id == 'cash-price') {
		formPayment.value.cash_price = event.target.value.replaceAll(',', '');

		formPayment.value.card_price = formPayment.value.payment_price - formPayment.value.cash_price;
		formPayment.value.cash_receipt_price = formPayment.value.cash_price;
	}
	if (event.target.id == 'cash-transfer-price') {
		if (event.target.value.length === 0) event.target.value = 0;
		formPayment.value.cash_transfer_price = parseInt(event.target.value.replaceAll(',', ''));

		formPayment.value.card_price =
			formPayment.value.payment_price - parseInt(formPayment.value.cash_price) - formPayment.value.cash_transfer_price;
		formPayment.value.cash_receipt_price = parseInt(formPayment.value.cash_price) + formPayment.value.cash_transfer_price;
	}
	if (event.target.id == 'cash-receipt-price') formPayment.value.cash_receipt_price = event.target.value.replaceAll(',', '');
	if (event.target.id == 'payment-price') {
		formPayment.value.payment_price = event.target.value.replaceAll(',', '');
		formPayment.value.card_price = formPayment.value.payment_price;
		formPayment.value.cash_price = 0;
		formPayment.value.cash_transfer_price = 0;
		formPayment.value.cash_receipt_price = 0;
	} else {
		formPayment.value.payment_price =
			parseInt(formPayment.value.card_price) +
			parseInt(formPayment.value.cash_price) +
			parseInt(formPayment.value.cash_transfer_price);
	}

	formPayment.value.unpaid_price = formPayment.value.sale_after_price - formPayment.value.payment_price;
	if(formPayment.value.unpaid_price > 0) formPayment.value.status = 'partial'
	else formPayment.value.status = 'complete'
};

const fnInsertPayment = () => {
	if (arrPaymentDetail.value.length == 0) {
		emit('alertMessage', '진료항목 내역이 없습니다.');

		return;
	}

	formPayment.value.cash_receipt_yn = formPayment.value.cash_receipt_yn == true ? 'Y' : 'N';
	formPayment.value.detail_arr = arrPaymentDetail.value;
	let tempObj = { ...formPayment.value };

	tempObj.payment_date = displayPaymentDate.value.replaceAll('-', '');

	loading.value = true;
	storeTreatementPayment
		.insertTreatementPayment(tempObj)
		.then(data => {
			fnPaymentInit();

			if (data.status == '200') {
				fnTreatementPayment();
				fnTreatement();

				emit('refresh', { type: 'payment' });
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

const fnUpdatePayment = () => {
	arrPaymentDetail.value.forEach((obj, index) => {
		tempPaymentDetail.push(obj);
	});

	formPayment.value.cash_receipt_yn = formPayment.value.cash_receipt_yn == true ? 'Y' : 'N';
	formPayment.value.detail_arr = tempPaymentDetail;
	let tempObj = { ...formPayment.value };

	tempObj.payment_date = displayPaymentDate.value.replaceAll('-', '');

	loading.value = true;
	storeTreatementPayment
		.updateTreatementPayment(tempObj)
		.then(data => {
			fnPaymentInit();

			if (data.status == '200') {
				fnTreatementPayment();
				fnTreatement();

				emit('refresh', { type: 'payment' });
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

const fnDeletePayment = () => {
	confirmMessage.value = '삭제하시겠습니까?';
};

const fnDeletePaymentExec = () => {
	confirmMessage.value = '';

	loading.value = true;
	storeTreatementPayment
		.deleteTreatementPayment(formPayment.value)
		.then(data => {
			fnPaymentInit();

			if (data.status == '200') {
				fnTreatementPayment();
				fnTreatement();

				emit('refresh', { type: 'payment' });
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

let tempPaymentDetailIdx = 0;
let tempPaymentIdx = 0;
//수납세부내역 더블클릭시
const fnSelectListItemPaymentDetail = (obj, index, event) => {
	let eleTr = event.currentTarget;
	eleTr
		.closest('table')
		.querySelectorAll('tr')
		.forEach(ele => {
			ele.classList.remove('active');
		});
	eleTr.classList.add('active');

	tempPaymentDetailIdx = index;
	let tax_yn = 'N';
	if (obj.tax_yn == 'Y') {
		tax_yn = true;
	} else {
		tax_yn = false;
	}
	formPaymentDetail.value = { ...obj, ...{ tax_yn: tax_yn } };

	itemKeyword.value = obj.item_name + '-' + obj.item_name_detail;

	paymentDetailAction.value = 'update';
};

//수납내역 더블클릭시
const fnSelectListItemPayment = (obj, event) => {
	let eleTr = event.currentTarget;
	eleTr
		.closest('table')
		.querySelectorAll('tr')
		.forEach(ele => {
			ele.classList.remove('active');
		});
	eleTr.classList.add('active');

	fnPaymentDetailInit();

	let cash_receipt_yn = 'N';
	if (obj.cash_receipt_yn == 'Y') {
		cash_receipt_yn = true;
	} else {
		cash_receipt_yn = false;
	}
	formPayment.value = { ...obj, ...{ cash_receipt_yn: cash_receipt_yn } };
	tempPaymentIdx = obj.payment_idx;

	if (!propPtno.ptno) return;
	loading.value = true;
	storeTreatementPayment
		.getTreatementPaymentDetailList({ ptno: propPtno.ptno, payment_idx: obj.payment_idx })
		.then(data => {
			arrPaymentDetail.value = data;
		})
		.finally(() => {
			loading.value = false;
		});

	paymentAction.value = 'update';
	tempPaymentDetail = [];
};

//예약에서 선택한 접수자/상담자/담당의 가져옴
const fnCheckId = obj => {
	formPaymentDetail.value = {
		...formPaymentDetail.value,
		...{ receptionist_id: obj.receptionist_id, counselor_id: obj.counselor_id, therapist_id: obj.therapist_id, doctor_id: obj.doctor_id },
	};
};

const emit = defineEmits(['alertMessage', 'refresh']);
defineExpose({ fnCheckId });
</script>

<template>
	<div class="treatement-payment-wrap">
		<div class="block-flex">
			<div class="block-column">
				<div class="block-flex">
					<div>
						<div class="block-row">
							<span class="input-item">
								<label for="payment_date">수납일자</label>
								<input type="date" id="payment_date" autocomplete="off" v-model="displayPaymentDate" />
							</span>
						</div>
					</div>
					<div class="flex-3 ml-5">
						<div class="block-row">
							<span class="input-item flex">
								<label class="flex">상담항목</label>
								<div class="flex-1">
									<button v-for="item in arrTodayCounselItem" v-on:click="fnSelectItem(item)">
										{{ item.item_name }} - {{ item.item_detail_name }}
									</button>
								</div>
							</span>
						</div>
					</div>
					<div class="flex-3 ml-5">
						<div class="block-row">
							<span class="input-item flex">
								<label class="flex">진료항목</label>
								<div class="flex-1">
									<button v-for="item in arrTreatementItem" v-on:click="fnSelectItemPayment(item)">
										{{ item.item_name }} - {{ item.item_detail_name }}
									</button>
								</div>
							</span>
						</div>
					</div>
				</div>
			</div>
		</div>

		<h2 class="mt-5">수납 세부내역 등록</h2>

		<div class="block-flex">
			<div class="block-column">
				<div class="block-row">
					<div class="block-flex">
						<span class="input-item treatement-item">
							<SearchTreatementItem ref="refSearchTreatementItem" v-if="flagSearchTreatementItem"
								@modalClose="flagSearchTreatementItem = false" @selectItem="fnSelectItem" />

							<label for="name">진료항목</label>
							<input type="text" id="name" autocomplete="off" v-model="itemKeyword"
								@keyup="fnTreatementItemSearch" @focus="fnTreatementItemSearchReset" />
						</span>

						<span class="flex-3">
							<span class="checkbox-item">
								<input type="checkbox" id="tax-yn" v-model="formPaymentDetail.tax_yn" style="margin-right: 5px;" />
								<label for="tax-yn">과세여부</label>
							</span>
							<span class="select-item">
								<label for="item-count" style="width: 40px">횟수</label>
								<select name="item-count" id="item-count" style="min-width: 50px"
									v-model="formPaymentDetail.item_count">
									<option v-for="n in 51" :value="n - 1">{{ n - 1 }}</option>
								</select>
							</span>
						</span>

						<div class="flex-2 text-right">
							<span class="select-item">
								<label for="receptionist">접수자</label>
								<select name="receptionist" id="receptionist"
									v-model="formPaymentDetail.receptionist_id">
									<option value="" selected>선택안함</option>
									<option v-for="receptionist in storeSetting.receptionistList"
										v-bind:value="receptionist.xur_id">
										{{ receptionist.xur_name }}
									</option>
								</select>
							</span>
							<span class="select-item">
								<label for="counselor">상담자</label>
								<select name="counselor" id="counselor" v-model="formPaymentDetail.counselor_id">
									<option value="" selected>선택안함</option>
									<option v-for="counselor in storeSetting.counselorList"
										v-bind:value="counselor.xur_id">
										{{ counselor.xur_name }}
									</option>
								</select>
							</span>
							<span class="select-item">
								<label for="therapist">치료사</label>
								<select name="therapist" id="therapist" v-model="formPaymentDetail.therapist_id">
									<option value="" selected>선택안함</option>
									<option v-for="therapist in storeSetting.therapistList" 
										v-bind:value="therapist.xur_id">
										{{ therapist.xur_name }}
									</option>
								</select>
							</span>
							<span class="select-item">
								<label for="doctor">담당의</label>
								<select name="doctor" id="doctor" v-model="formPaymentDetail.doctor_id">
									<option value="" selected>선택안함</option>
									<option v-for="doctor in storeSetting.doctorList" v-bind:value="doctor.bdt_license">
										{{ doctor.bdt_docname }}
									</option>
								</select>
							</span>
						</div>
					</div>
				</div>

				<div class="block-row">
					<div class="block-flex">
						<div class="flex-4">
							<span class="input-item">
								<label for="detail-charge-price">총진료비</label>
								<input type="text" class="price" id="detail-charge-price" ref="refDetailChargePrice"
									autocomplete="off" :value="fnNumberComma(formPaymentDetail.charge_price)"
									@input="fnPaymentDetailCalculate" @focus="refDetailChargePrice.select()" readonly />
							</span>

							<span class="input-item">
								<label for="detail-sale-price">할인액</label>
								<input type="text" class="price" id="detail-sale-price" ref="refDetailSalePrice"
									autocomplete="off" :value="fnNumberComma(formPaymentDetail.sale_price)"
									@input="fnPaymentDetailCalculate" @focus="refDetailSalePrice.select()" />
							</span>
							<span class="input-item">
								<label for="detail-sale-after-price" style="width: 75px">순매출액</label>
								<input type="text" class="price" id="detail-sale-after-price"
									ref="refDetailSaleAfterPrice" autocomplete="off"
									:value="fnNumberComma(formPaymentDetail.sale_after_price)"
									@input="fnPaymentDetailCalculate" readonly />
							</span>
						</div>
						<div class="btn-wrap">
							<button class="active" v-on:click="fnAddPaymentDetail"
								v-if="paymentDetailAction == 'insert'">추가</button>
							<button class="active" v-on:click="fnUpdatePaymentDetail"
								v-if="paymentDetailAction == 'update'">수정</button>
							<button v-on:click="fnPaymentDetailInit">초기화</button>
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="scroll-wrap mt-5 payment-detail">
			<table>
				<colgroup>
					<col width="90px" />
					<col width="*" />
					<col width="100px" />
					<col width="100px" />
					<col width="100px" />
					<col width="50px" />
					<col width="50px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="40px" />
				</colgroup>
				<thead>
					<tr>
						<th>수납일자</th>
						<th>진료항목</th>
						<th>총진료비</th>
						<th>할인액</th>
						<th>순매출액</th>
						<th>과세</th>
						<th>횟수</th>
						<th>접수자</th>
						<th>상담자</th>
						<th>치료사</th>
						<th>담당의</th>
						<th>괸리</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(paymentDetail, index) in arrPaymentDetail"
						v-on:dblclick="fnSelectListItemPaymentDetail(paymentDetail, index, $event)">
						<td>{{ stringUtil.toDashDate(paymentDetail.payment_date) }}</td>
						<td>{{ paymentDetail.item_name }} - {{ paymentDetail.item_name_detail }}</td>
						<td>{{ stringUtil.comma(paymentDetail.charge_price) }}</td>
						<td>{{ stringUtil.comma(paymentDetail.sale_price) }}</td>
						<td>{{ stringUtil.comma(paymentDetail.sale_after_price) }}</td>
						<td>{{ paymentDetail.tax_yn }}</td>
						<td>{{ paymentDetail.item_count }}</td>
						<td>{{ stringUtil.toIdName(paymentDetail.receptionist_id, 'xur_id',
							storeSetting.receptionistList).xur_name }}</td>
						<td>{{ stringUtil.toIdName(paymentDetail.counselor_id, 'xur_id',
							storeSetting.counselorList).xur_name }}</td>
						<td>{{ stringUtil.toIdName(paymentDetail.therapist_id, 'xur_id',
							storeSetting.therapistList).xur_name }}</td>
						<td>{{ stringUtil.toIdName(paymentDetail.doctor_id, 'bdt_license',
							storeSetting.doctorList).bdt_docname }}</td>
						<td>
							<button v-on:click="fnPaymentDetailRemove(paymentDetail, index)">
								<IconX />
							</button>
						</td>
					</tr>
					<tr v-if="arrPaymentDetail.length == 0">
						<td colspan="12">등록된 진료항목이 없습니다.</td>
					</tr>
				</tbody>
			</table>
		</div>

		<h2 class="mt-5">수납 등록</h2>

		<div class="block-flex">
			<div class="block-column">
				<div class="block-row">
					<div class="block-flex">
						<span class="input-item">
							<label for="charge-price" style="width: 76px">총진료비</label>
							<input type="text" class="price" ref="refChargePrice" id="charge-price"
								:value="fnNumberComma(formPayment.charge_price)" autocomplete="off" readonly />
						</span>

						<span class="input-item">
							<label for="sale-price">할인액</label>
							<input type="text" class="price" ref="refSalePrice" id="sale-price"
								:value="fnNumberComma(formPayment.sale_price)" autocomplete="off" readonly />
						</span>

						<span class="input-item">
							<label for="sale-after-price" style="width: 76px">순매출액</label>
							<input type="text" class="price" ref="refSaleAfterPrice" id="sale-after-price"
								:value="fnNumberComma(formPayment.sale_after_price)" autocomplete="off" readonly />
						</span>

						<span class="input-item">
							<label for="payment-price" style="width: 76px">실제수납액</label>
							<input type="text" class="price" ref="refPaymentPrice" id="payment-price"
								:value="fnNumberComma(formPayment.payment_price)" @input="fnPaymentCalculate"
								@focus="refPaymentPrice.select()" autocomplete="off" />
						</span>

						<span class="input-item">
							<label for="unpaid-price">미수금</label>
							<input type="text" class="price" ref="refUnpaidPrice" id="unpaid-price"
								:value="fnNumberComma(formPayment.unpaid_price)" autocomplete="off" readonly />
						</span>
					</div>
				</div>

				<div class="block-row">
					<div class="block-flex">
						<span class="input-item">
							<label for="card-price" style="width: 76px">카드결제</label>
							<input type="text" class="price" ref="refCardPrice" id="card-price"
								:value="fnNumberComma(formPayment.card_price)" autocomplete="off"
								@input="fnPaymentCalculate" />
						</span>

						<span class="input-item">
							<label for="card-gubun">카드종류</label>
							<select id="card-gubun" v-model="formPayment.card_gubun">
								<option value="" selected>선택안함</option>
								<option v-for="card in storeCommon.arrCardGubun" v-bind:value="card.code">{{ card.name }}</option>
							</select>
						</span>
					</div>
				</div>

				<div class="block-row">
					<div class="block-flex">
						<span class="input-item">
							<label for="cash-price" style="width: 76px">현금결제</label>
							<input type="text" class="price" id="cash-price"
								:value="fnNumberComma(formPayment.cash_price)" autocomplete="off"
								@input="fnPaymentCalculate" />
						</span>

						<span class="input-item">
							<label for="cash-transfer-price" style="width: 76px">통장입금</label>
							<input type="text" class="price" id="cash-transfer-price"
								:value="fnNumberComma(formPayment.cash_transfer_price)" autocomplete="off"
								@input="fnPaymentCalculate" />
						</span>

						<span class="input-item">
							<label for="cash-receipt-price" style="width: 76px">현금영수증</label>
							<input type="text" class="price" id="cash-receipt-price"
								:value="fnNumberComma(formPayment.cash_receipt_price)" autocomplete="off"
								@input="fnPaymentCalculate" />
						</span>
						<span class="input-item">
							<label for="cash-receipt-yn" style="width: 136px">현금영수증 발행여부</label>
							<input type="checkbox" id="cash-receipt-yn" v-model="formPayment.cash_receipt_yn"
								value="Y" />
						</span>
					</div>
				</div>

				<div class="block-row">
					<div class="block-flex">
						<div class="flex-4">
							<span class="input-item">
								<div class="block-flex">
									<label for="payment_memo">수납메모</label>
									<textarea id="payment_memo" class="memo"
										v-model="formPayment.payment_memo"></textarea>
								</div>
							</span>
						</div>
						<div class="btn-wrap">
							<button class="active" v-on:click="fnInsertPayment"
								v-if="paymentAction == 'insert'">수납등록저장</button>
							<button class="active" v-on:click="fnDeletePayment"
								v-if="paymentAction == 'update'">삭제하기</button>
							<button class="active" v-on:click="fnUpdatePayment"
								v-if="paymentAction == 'update'">수납수정저장</button>
							<!-- <button v-on:click="fnInit">삭제</button> -->
							<button v-on:click="fnPaymentInit">초기화</button>
						</div>
					</div>
				</div>
			</div>
		</div>

		<div class="scroll-wrap payment mt-5">
			<table>
				<colgroup>
					<col width="90px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="80px" />
					<col width="60px" />
					<col width="80px" />
					<col width="120px" />
					<col width="*" />
				</colgroup>
				<thead>
					<tr>
						<th>수납일자</th>
						<th>총진료비</th>
						<th>할인액</th>
						<th>순매출액</th>
						<th>실제수납액</th>
						<th>미수금</th>
						<th>카드결제</th>
						<th>카드종류</th>
						<th>현금결제</th>
						<th>통장입금</th>
						<th>현금영수증</th>
						<th>발행여부</th>
						<th>결재상태</th>
						<th>결재시간</th>
						<th>수납메모</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="payment in arrPayment" v-on:dblclick="fnSelectListItemPayment(payment, $event)">
						<td>{{ stringUtil.toDashDate(payment.payment_date) }}</td>
						<td>{{ stringUtil.comma(payment.charge_price) }}</td>
						<td>{{ stringUtil.comma(payment.sale_price) }}</td>
						<td>{{ stringUtil.comma(payment.sale_after_price) }}</td>
						<td>{{ stringUtil.comma(payment.payment_price) }}</td>
						<td>{{ stringUtil.comma(payment.unpaid_price) }}</td>
						<td>{{ stringUtil.comma(payment.card_price) }}</td>
						<td>{{ stringUtil.toCardGubun(payment.card_gubun) }}</td>
						<td>{{ stringUtil.comma(payment.cash_price) }}</td>
						<td>{{ stringUtil.comma(payment.cash_transfer_price) }}</td>
						<td>{{ stringUtil.comma(payment.cash_receipt_price) }}</td>
						<td>{{ payment.cash_receipt_yn }}</td>
						<td>{{ stringUtil.toStatus(payment.status) }}</td>
						<td>{{ payment.payment_time }}</td>
						<td>{{ payment.payment_memo }}</td>
					</tr>
					<tr>
						<td colspan="15" v-if="arrPayment.length == 0">등록된 수납내역이 없습니다.</td>
					</tr>
				</tbody>
			</table>
		</div>

		<Loading v-if="loading" />

		<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnDeletePaymentExec" />
	</div>
</template>

<style scoped>
.treatement-payment-wrap {
	position: relative;

	.block-flex {
		display: flex;
		align-items: center;

		.treatement-item {
			position: relative;

			input {
				height: 26px;
			}

			.search-treatement-item-wrap {
				right: -250px;
			}
		}

		.block-column {
			flex: 1 1 0;

			padding: 5px;
			border: 1px solid #ccc;
			border-radius: 5px;

			.btn-wrap {
				text-align: right;

				button {
					width: 100px;
					height: 34px;
					margin: 0 5px;
				}
			}

			.memo {
				width: 500px;
			}
		}
	}

	.block-row {
		h3 {
			margin: 0;
		}

		margin: 2px 0;
		padding: 5px;

		textarea {
			width: 100%;

			resize: none;

			&:focus {
				outline: none;
			}
		}

		button {
			margin-right: 5px;
			background-color: #fff;
		}

		.input-item {
			display: inline-block;
			margin-right: 10px;

			label {
				display: inline-flex;
				align-items: center;
				width: 60px;

				&.underline {
					text-decoration: underline;
				}
			}

			input[type='text'] {
				width: 120px;
			}

			input.price {
				width: 80px;
			}
		}

		.select-item {
			display: inline-block;

			width: 130px;

			label {
				display: inline-block;
				width: 45px;
				text-align: left;
			}

			select {
				width: 80px;
			}
		}

		.checkbox-item {
			margin-right: 10px;
		}
	}

	h2 {
		margin: 5px 0 1px 0;
		padding: 0 5px 0 0;
		font-size: 14px;
		text-align: right;
	}

	.scroll-wrap {
		height: 115px;
		overflow: auto;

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
				&:hover {
					background-color: #f7f7f7;
				}

				th,
				td {
					padding: 2px 0;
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
		}

		&.payment {
			height: 127px;

			table {
				width: 1500px;

				tr {
					&.active {
						background-color: rgb(218, 218, 218);
					}
				}
			}
		}

		&.payment-detail {
			table {
				tr {
					&.active {
						background-color: rgb(218, 218, 218);
					}
				}
			}
		}
	}
}

.flex {
	display: flex !important;
}

.flex-1 {
	flex: 1 1 0;
	display: flex;
	align-items: center;
}

.flex-2 {
	flex: 2 1 0;
	display: flex;
	align-items: center;
}

.flex-3 {
	flex: 3 1 0;
	display: flex;
	align-items: center;
}

.flex-4 {
	flex: 4 1 0;
	display: flex;
	align-items: center;
}

.flex-5 {
	flex: 5 1 0;
	display: flex;
	align-items: center;
}

.flex-6 {
	flex: 6 1 0;
	display: flex;
	align-items: center;
}

.flex-7 {
	flex: 7 1 0;
	display: flex;
	align-items: center;
}

.text-right {
	justify-content: end;
}

.mt-5 {
	margin-top: 5px !important;
}

.mt-10 {
	margin-top: 10px !important;
}

input[readonly] {
	background-color: #efefef;
}
</style>
