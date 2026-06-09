<script setup>
import { ref, onMounted, inject } from 'vue';
import { statisticsStore } from '@/stores/statistics';
import SalesSearchConditionMonth from './SalesSearchConditionMonth.vue';
import Loading from '../common/Loading.vue';

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeStatistics = statisticsStore();

const loading = ref(false);

const fnSearch = obj => {
	loading.value = true;
	storeStatistics.getPeriodPaymentMonthList(obj);
	storeStatistics.getPeriodPaymentTotal(obj).then(data => {
		loading.value = false;
	});
};
</script>

<template>
	<div class="statistics-sales-detail-wrap">
		<SalesSearchConditionMonth @execSearch="fnSearch" />

		<div class="section">
			<div class="list-wrap">
				<table class="table table-bordered">
					<colgroup>
						<col width="100px" />
						<col width="*" />
						<col width="130px" />
						<col width="130px" />
						<col width="150px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
					</colgroup>
					<thead>
						<tr>
							<th>수납월</th>
							<th>건수</th>
							<th>총진료비</th>
							<th>할인액</th>
							<th>순매출액</th>
							<th>실제수납액</th>
							<th>미수금</th>
							<th>카드결제</th>
							<th>현금결제</th>
							<th>통장입금</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="periodPayment in storeStatistics.periodPaymentMonthList">
							<td class="center">{{ stringUtil.toMonth(periodPayment.payment_date) }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.count) }}건</td>
							<td class="right">{{ stringUtil.comma(periodPayment.charge_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.sale_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.sale_after_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.payment_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.unpaid_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.card_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.cash_price) }}원</td>
							<td class="right">{{ stringUtil.comma(periodPayment.cash_transfer_price) }}원</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<div class="section" v-if="storeStatistics.periodPaymentTotal">
			<div>
				<table class="table table-bordered">
					<colgroup>
						<col width="*" />
						<col width="130px" />
						<col width="130px" />
						<col width="150px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
					</colgroup>
					<thead>
						<tr>
							<th>총 건수</th>
							<th>총진료비</th>
							<th>할인액</th>
							<th>순매출액</th>
							<th>실제수납액</th>
							<th>미수금</th>
							<th>카드결제</th>
							<th>현금결제</th>
							<th>통장입금</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.count) }}건</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.charge_price) }}원
							</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.sale_price) }}원
							</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.sale_after_price)
							}}원</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.payment_price) }}원
							</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.unpaid_price) }}원
							</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.card_price) }}원
							</td>
							<td class="right">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.cash_price) }}원
							</td>
							<td class="right">{{
								stringUtil.comma(storeStatistics.periodPaymentTotal.cash_transfer_price) }}원</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style>
.statistics-sales-detail-wrap {
	.section {
		box-shadow: 5px 5px 5px 5px #efefef;
		margin-top: 10px;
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
	}

	table {
		thead {
			tr {
				th {
					position: sticky;
					top: 0;

					text-align: center;
					vertical-align: middle;
					background-color: #efefef;

					&.under {
						text-decoration: underline;
					}

					.sort-wrap {
						vertical-align: text-top;
						display: inline-block;

						div {
							line-height: 0;

							.active {
								color: #009fe3;
							}
						}
					}
				}
			}
		}

		tbody {
			tr {
				td {
					&.no_data {
						padding: 200px;
						text-align: center;
					}

					&.center {
						text-align: center;
					}

					&.right {
						text-align: right;
						padding-right: 14px;
					}

					span {
						.word {
							font-weight: bold;
							color: #0d7bcb;
						}
					}

					button {
						background-color: #fff;
						border: 1px solid #000;
						border-radius: 5px;
						margin-right: 3px;
					}
				}
			}
		}
	}

	.btn-wrap {
		display: flex;
		flex: none;

		width: 100%;

		justify-content: right;

		align-items: center;

		button {
			display: flex;
			align-items: center;
			height: 30px;
			border: 1px solid #000;
		}
	}

	.list-wrap {
		overflow: auto;
		height: calc(100vh - 400px);
	}

	.text-center {
		justify-content: center;
	}

	button {
		border: 1px solid #000;
	}

	input[type='text'],
	input[type='date'] {
		height: 30px;
	}

	select {
		height: 30px;
	}

	.mb-30 {
		margin-bottom: 30px;
	}
}
</style>
