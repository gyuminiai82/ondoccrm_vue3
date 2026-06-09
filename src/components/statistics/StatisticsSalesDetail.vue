<script setup>
import { ref, onMounted, inject } from 'vue';
import { statisticsStore } from '@/stores/statistics';
import { settingStore } from '@/stores/setting';
import { commonStore } from '@/stores/common';
import SalesSearchConditionDetail from './SalesSearchConditionDetail.vue';
import StatisticsSalesDetailPayment from './StatisticsSalesDetailPayment.vue';
import Loading from '../common/Loading.vue';

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeStatistics = statisticsStore();
const storeSetting = settingStore();
const storeCommon = commonStore();

const refStatisticsSalesDetailPayment = ref();

const flagStatisticsSalesDetailPayment = ref(false);
const loading = ref(false);

onMounted(() => {
	storeSetting.getDoctor().then(obj => { });
	storeSetting.getUsrmngr().then(obj => { });
});

const fnSearch = obj => {
	loading.value = true;
	storeStatistics.getPeriodPaymentList(obj).then(data => {
		loading.value = false;
	});
	storeStatistics.getPeriodPaymentTotal(obj);
};

const fnPaymentDetailView = obj => {
	flagStatisticsSalesDetailPayment.value = true;

	setTimeout(() => {
		refStatisticsSalesDetailPayment.value.init(obj);
	}, 10);
};
</script>

<template>
	<div class="statistics-sales-detail-wrap">
		<SalesSearchConditionDetail @execSearch="fnSearch" />

		<div class="section" v-if="storeStatistics.periodPaymentTotal">
			<div>
				<table class="table table-bordered">
					<colgroup>
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
						<col width="130px" />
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
							<th>실수납액</th>
							<th>미수금</th>
							<th>카드결제</th>
							<th>현금결제</th>
							<th>통장입금</th>
						</tr>
					</thead>
					<tbody>
						<tr>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.count) }}건</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.charge_price) }}
							</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.sale_price) }}
							</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.sale_after_price)
							}}</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.payment_price) }}
							</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.unpaid_price) }}
							</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.card_price) }}
							</td>
							<td class="center">{{ stringUtil.comma(storeStatistics.periodPaymentTotal.cash_price) }}
							</td>
							<td class="center">{{
								stringUtil.comma(storeStatistics.periodPaymentTotal.cash_transfer_price) }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<div class="section relative">
			<div class="scroll-wrap">
				<table class="table table-bordered detail">
					<colgroup>
						<col width="5%" />
						<col width="5%" />
						<col width="6%" />
						<col width="5%" />
						<col width="5%" />
						<col width="5%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
						<col width="6%" />
					</colgroup>
					<thead>
						<tr>
							<th rowspan="2">수납일자</th>
							<th rowspan="2">시간</th>
							<th rowspan="2">차트번호</th>
							<th rowspan="2">환자명</th>
							<th rowspan="2">생년월일</th>
							<th rowspan="2">나이</th>
							<th rowspan="2">총진료비</th>
							<th rowspan="2">할인액</th>
							<th rowspan="2">순매출액</th>
							<th colspan="6" style="border-right: 0">결제금액</th>
							<th rowspan="2">세부내역</th>
						</tr>
						<tr class="second">
							<th>미수금</th>
							<th>실수납액</th>
							<th>카드결제</th>
							<th>현금결제</th>
							<th>통장입금</th>
							<th style="border-right: 0">카드사</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="periodPayment in storeStatistics.periodPaymentList">
							<td class="center">{{ stringUtil.toDate(periodPayment.payment_date) }}</td>
							<td class="center">{{ stringUtil.toTime(periodPayment.write_date.slice(-4)) }}</td>
							<td class="center">{{ periodPayment.ptno }}</td>
							<td class="center">{{ periodPayment.bpt_name }}</td>
							<td class="center">{{ stringUtil.toDate(periodPayment.bpt_birth) }}</td>
							<td class="center">{{ periodPayment.bpt_yage }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.charge_price) }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.sale_price) }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.sale_after_price) }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.unpaid_price) }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.payment_price) }}</td>
							<td class="center">
								{{ stringUtil.comma(periodPayment.card_price) }}
								<span v-if="periodPayment.card_gubun">

								</span>
							</td>
							<td class="center">{{ stringUtil.comma(periodPayment.cash_price) }}</td>
							<td class="center">{{ stringUtil.comma(periodPayment.cash_transfer_price) }}</td>
							<td class="center">{{
								storeCommon.arrCardGubun.find(obj => {
									return obj.code === periodPayment.card_gubun;
								})?.name
							}}</td>
							<td class="center">
								<button v-on:click="fnPaymentDetailView(periodPayment)">상세보기</button>
							</td>
						</tr>
					</tbody>
				</table>
			</div>

			<StatisticsSalesDetailPayment v-if="flagStatisticsSalesDetailPayment" ref="refStatisticsSalesDetailPayment"
				@modalClose="flagStatisticsSalesDetailPayment = false" />
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.statistics-sales-detail-wrap {
	table {
		border-collapse: separate;
		border-spacing: 0;

		border-left: 0;

		thead {
			position: sticky;
			top: 0;

			tr {
				th {
					box-shadow: inset 0 1px 0 #000000, inset 0 -1px 0 #000000;
				}
			}

			tr {
				th {
					border-bottom: 0;
				}
			}
		}

		tr {

			th,
			td {
				vertical-align: middle;
				border-bottom: 1px solid #000;
			}

			th:last-child,
			td:last-child {
				border-right: 1px solid #000000;
			}
		}
	}

	.scroll-wrap {
		overflow: auto;
		width: calc(100vw - 350px);
		height: calc(100vh - 500px);
	}

	.item_detail {
		width: 100%;
		min-width: 500px;
		margin-bottom: -1px;

		tr {

			th,
			td {
				text-align: center;
				padding: 1px 5px;
				border-right: 0 !important;

				&.text-left {
					text-align: left;
				}
			}

			th {
				background-color: #efefef;
			}
		}
	}

	.realtive {
		position: relative;
	}
}
</style>
