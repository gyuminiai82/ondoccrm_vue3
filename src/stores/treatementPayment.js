import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';
import { useCookies } from 'vue3-cookies'

const { cookies } = useCookies()

const storeCommon = commonStore();

let localApi = mande('')
if (import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)
const treatementPaymentUnpaidListCount = ref((cookies.get('ondoccrm.treatementPaymentUnpaidListCount')) ? cookies.get('ondoccrm.treatementPaymentUnpaidListCount') : '10')

function setTreatementPaymentUnpaidListCount(value) {
	cookies.set('ondoccrm.treatementPaymentUnpaidListCount', value, '3y')

	treatementPaymentUnpaidListCount.value = value
}

const treatementPaymentUnpaidLogListCount = ref((cookies.get('ondoccrm.treatementPaymentUnpaidLogListCount')) ? cookies.get('ondoccrm.treatementPaymentUnpaidLogListCount') : '10')

function setTreatementPaymentUnpaidLogListCount(value) {
	cookies.set('ondoccrm.treatementPaymentUnpaidLogListCount', value, '3y')

	treatementPaymentUnpaidLogListCount.value = value
}

export const treatementPaymentStore = defineStore('treatementPayment', () => {
	const treatementPaymentList = ref(null);
	async function getTreatementPaymentList(obj) {
		this.treatementPaymentList = await localApi.get('/crmTreatementPaymentList', {
			query: {
				ptno: obj.ptno,
				del_yn: 'N'
			},
			headers: { 'token': storeCommon.token }
		});

		return this.treatementPaymentList;
	}

	async function insertTreatementPayment(obj) {
		let formData = new FormData();
		formData.append('operation_schedule_idx', obj.operation_schedule_idx);
		formData.append('ptno', obj.ptno);
		formData.append('payment_date', obj.payment_date);
		formData.append('charge_price', obj.charge_price);
		formData.append('sale_price', obj.sale_price);
		formData.append('sale_after_price', obj.sale_after_price);
		formData.append('payment_price', obj.payment_price);
		formData.append('unpaid_price', obj.unpaid_price);
		formData.append('card_price', obj.card_price);
		formData.append('card_gubun', obj.card_gubun);
		formData.append('card_installment_period', obj.card_installment_period);
		formData.append('cash_price', obj.cash_price);
		formData.append('cash_transfer_price', obj.cash_transfer_price);
		formData.append('cash_receipt_price', obj.cash_receipt_price);
		formData.append('cash_receipt_yn', obj.cash_receipt_yn);
		formData.append('payment_memo', obj.payment_memo);
		formData.append('status', obj.status);
		formData.append('detail_arr', JSON.stringify(obj.detail_arr));
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmTreatementPayment', formData, { headers: { 'token': storeCommon.token } });
	}

	async function updateTreatementPayment(obj) {
		let formData = new FormData();
		formData.append('payment_idx', obj.payment_idx);
		formData.append('ptno', obj.ptno);
		formData.append('payment_date', obj.payment_date);
		formData.append('charge_price', obj.charge_price);
		formData.append('sale_price', obj.sale_price);
		formData.append('sale_after_price', obj.sale_after_price);
		formData.append('payment_price', obj.payment_price);
		formData.append('unpaid_price', obj.unpaid_price);
		formData.append('card_price', obj.card_price);
		formData.append('card_gubun', obj.card_gubun);
		formData.append('card_installment_period', obj.card_installment_period);
		formData.append('cash_price', obj.cash_price);
		formData.append('cash_transfer_price', obj.cash_transfer_price);
		formData.append('cash_receipt_price', obj.cash_receipt_price);
		formData.append('cash_receipt_yn', obj.cash_receipt_yn);
		formData.append('payment_memo', obj.payment_memo);
		formData.append('status', obj.status);
		formData.append('detail_arr', JSON.stringify(obj.detail_arr));
		formData.append('modify_id', storeCommon.memberId);

		return await localApi.put('/crmTreatementPayment', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteTreatementPayment(obj) {
		return await localApi.delete('/crmTreatementPayment', {
			query: {
				payment_idx: obj.payment_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	const treatementPaymentDetailList = ref(null);
	async function getTreatementPaymentDetailList(obj) {
		this.treatementPaymentDetailList = await localApi.get('/crmTreatementPaymentDetailList', {
			query: {
				ptno: obj.ptno,
				payment_idx: obj.payment_idx,
				del_yn: 'N'
			},
			headers: { 'token': storeCommon.token }
		});

		return this.treatementPaymentDetailList;
	}

	const treatementPaymentDetailItemList = ref(null);
	async function getTreatementPaymentDetailItemList(obj) {
		this.treatementPaymentDetailItemList = await localApi.get('/crmTreatementPaymentDetailItemList', {
			query: { ptno: obj.ptno, del_yn: 'N' },
			headers: { 'token': storeCommon.token }
		});

		return this.treatementPaymentDetailItemList;
	}

	const treatementPaymentUnpaidData = ref(null)
	const treatementPaymentUnpaidList = ref(null);
	async function getTreatementPaymentUnpaidList(obj) {
		this.treatementPaymentUnpaidData = await localApi.get('/crmTreatementPaymentUnpaidList', {
			query: { ...obj },
			headers: { 'token': storeCommon.token }
		});
		this.treatementPaymentUnpaidList = this.treatementPaymentUnpaidData.data

		return this.treatementPaymentUnpaidData
	}

	async function getTreatementPaymentUnpaidCheckList(obj) {
		return await localApi.get('/crmTreatementPaymentUnpaidCheckList', {
			query: { ...obj },
			headers: { 'token': storeCommon.token }
		});
	}



	const treatementPaymentUnpaidLogData = ref(null)
	const treatementPaymentUnpaidLogList = ref(null);
	async function getTreatementPaymentUnpaidLogList(obj) {
		this.treatementPaymentUnpaidLogData = await localApi.get('/crmTreatementPaymentUnpaidLogList', {
			query: { ...obj },
			headers: { 'token': storeCommon.token }
		});
		this.treatementPaymentUnpaidLogList = this.treatementPaymentUnpaidLogData.data

		return this.treatementPaymentUnpaidLogData
	}

	async function insertTreatementPaymentUnpaidLog(obj) {
		let formData = new FormData();
		formData.append('payment_idx', obj.payment_idx);
		formData.append('payment_price', obj.payment_price);
		formData.append('payment_type', obj.payment_type);
		formData.append('card_gubun', obj.card_gubun);
		formData.append('write_id', storeCommon.memberId);

		return await localApi.post('/crmTreatementPaymentUnpaidLog', formData, { headers: { 'token': storeCommon.token } });
	}

	async function deleteTreatementPaymentUnpaidLog(obj) {
		return await localApi.delete('/crmTreatementPaymentUnpaidLog', {
			query: {
				log_idx: obj.log_idx,
				del_id: storeCommon.memberId
			},
			headers: {
				'token': storeCommon.token
			}
		});
	}

	// timeout 함수 생성
	function createTimeoutSignal(timeout) {
		const controller = new AbortController()
		setTimeout(() => controller.abort(), timeout)
		return controller.signal
	}

	return {
		treatementPaymentList,
		getTreatementPaymentList,
		insertTreatementPayment,
		updateTreatementPayment,
		deleteTreatementPayment,
		treatementPaymentDetailList,
		getTreatementPaymentDetailList,
		treatementPaymentDetailItemList,
		getTreatementPaymentDetailItemList,
		treatementPaymentUnpaidData,
		treatementPaymentUnpaidList,
		getTreatementPaymentUnpaidList,
		treatementPaymentUnpaidLogList,
		getTreatementPaymentUnpaidLogList,
		treatementPaymentUnpaidLogData,
		insertTreatementPaymentUnpaidLog,
		deleteTreatementPaymentUnpaidLog,
		treatementPaymentUnpaidListCount,
		setTreatementPaymentUnpaidListCount,
		treatementPaymentUnpaidLogListCount,
		setTreatementPaymentUnpaidLogListCount,
		getTreatementPaymentUnpaidCheckList,
	};
});
