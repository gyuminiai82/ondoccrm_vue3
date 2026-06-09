<script setup>
import { ref, onMounted, onUnmounted, inject, watch } from 'vue';
import { settingStore } from '@/stores/setting';
import { treatementPaymentStore } from '@/stores/treatementPayment';
import Loading from '../common/Loading.vue';
const propPtno = defineProps({
	ptno: String,
});

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSetting = settingStore();
const storeTreatementPayment = treatementPaymentStore();
const listPayment = ref([]);

const loading = ref(false);

onMounted(() => {
	fnPayment();
});

watch(
	() => propPtno.ptno,
	data => {
		fnPayment();
	}
);

const fnPayment = () => {
	if (!propPtno.ptno) return;
	loading.value = true;
	storeTreatementPayment
		.getTreatementPaymentList({ ptno: propPtno.ptno })
		.then(data => {
			listPayment.value = data;
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnSelectItem = (obj, event) => {
	let eleTr = event.currentTarget;
	eleTr
		.closest('table')
		.querySelectorAll('tr')
		.forEach(ele => {
			ele.classList.remove('active');
		});
	eleTr.classList.add('active');

	emit('selectItem', obj);
};

const fnSelectCancel = () => {
	document.querySelectorAll('.table-treatement-wrap table tr').forEach(ele => {
		ele.classList.remove('active');
	});
};

const emit = defineEmits(['selectItem']);
defineExpose({ fnPayment, fnSelectCancel });
</script>

<template>
	<div class="table-payment-wrap">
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
					<th>현금영수증</th>
					<th>발행여부</th>
					<th>결재상태</th>
					<th>결재시간</th>
					<th>수납메모</th>
				</tr>
			</thead>
			<tbody>
				<tr v-for="payment in listPayment" v-on:dblclick="fnSelectItem(payment, $event)">
					<td>{{ stringUtil.toDashDate(payment.payment_date) }}</td>
					<td>{{ stringUtil.comma(payment.charge_price) }}</td>
					<td>{{ stringUtil.comma(payment.sale_price) }}</td>
					<td>{{ stringUtil.comma(payment.sale_after_price) }}</td>
					<td>{{ stringUtil.comma(payment.payment_price) }}</td>
					<td>{{ stringUtil.comma(payment.unpaid_price) }}</td>
					<td>{{ stringUtil.comma(payment.card_price) }}</td>
					<td>{{ stringUtil.toCardGubun(payment.card_gubun) }}</td>
					<td>{{ stringUtil.comma(payment.cash_price) }}</td>
					<td>{{ stringUtil.comma(payment.cash_receipt_price) }}</td>
					<td>{{ payment.cash_receipt_yn }}</td>
					<td>{{ stringUtil.toStatus(payment.status) }}</td>
					<td>{{ payment.payment_time }}</td>
					<td>{{ payment.payment_memo }}</td>
				</tr>
				<tr v-if="listPayment.length == 0">
					<td colspan="14">등록된 데이터가 없습니다.</td>
				</tr>
			</tbody>
		</table>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.table-payment-wrap {
	position: relative;

	table {
		width: 1500px;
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
			&:hover {
				background-color: #f7f7f7;
			}

			th,
			td {
				text-align: center;
				border-right: 1px solid #000;
				border-bottom: 1px solid #000;
			}

			&.active {
				background-color: rgb(218, 218, 218);
			}
		}
	}
}
</style>
