<script setup>
import { ref, onMounted, inject } from 'vue';
import { statisticsStore } from '@/stores/statistics';
import { settingStore } from '@/stores/setting';
import SalesSearchCondition from './SalesSearchCondition.vue';
import Loading from '../common/Loading.vue';
import { Line } from 'vue-chartjs';
import { Bar } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, PointElement, LineElement, BarElement, CategoryScale, LinearScale } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, PointElement, LineElement, CategoryScale, LinearScale);

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeStatistics = statisticsStore();
const storeSetting = settingStore();

const loading = ref(false);

const sumReserveCount = ref(0)			//예약건수
const sumReserveCancelCount = ref(0)	//예약취소건수
const sumReserveNoVisit = ref(0)		//미방문건수
const sumReserveVisit = ref(0)			//방문건수
const sumSaleCount = ref(0)				//매출건수
const sumChargePrice = ref(0)			//총진료비
const sumSaleAfterPrice = ref(0)		//순매출액
const sumCntPrice = ref(0)				//건당 매출액

let arrLabel = [];
let flagGraphReserve = ref(false)
let flagGraphSale = ref(false)
let chartDataReserve = ref({});
let chartDataSale = ref({});

const fnSearch = obj => {
	loading.value = true;

	let arrReserveCount = [], arrReserveCancelCount = [], arrReserveNoVisit = [], arrReserveVisit = [];
	let arrSaleCount = [], arrChargePrice = [], arrSaleAfterPrice = [], arrCntPrice = [];
	arrLabel = []

	storeStatistics.getWeekdaySalesList(obj).then(data => {
		flagGraphReserve.value = false
		flagGraphSale.value = false

		storeStatistics.weekdaySalesList.forEach((itemObj) => {
			arrLabel.push(stringUtil.toWeekday(itemObj.weekday))

			arrReserveCount.push(itemObj.reserve_count);	//예약
			arrReserveCancelCount.push(itemObj.reserve_cancel_count)	//예약취소
			arrReserveNoVisit.push(itemObj.reserve_no_visit)	//미방문
			arrReserveVisit.push(itemObj.reserve_visit);		//방문

			arrSaleCount.push(itemObj.sale_count);	//매출건수
			arrChargePrice.push(itemObj.charge_price);		//총진료비
			arrSaleAfterPrice.push(itemObj.sale_after_price);		//순매출액
			arrCntPrice.push(itemObj.cnt_price);		//건당 매출액
		})

		sumReserveCount.value = arrReserveCount.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumReserveCancelCount.value = arrReserveCancelCount.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumReserveNoVisit.value = arrReserveNoVisit.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumReserveVisit.value = arrReserveVisit.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumSaleCount.value = arrSaleCount.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumChargePrice.value = arrChargePrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumSaleAfterPrice.value = arrSaleAfterPrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
		sumCntPrice.value = arrCntPrice.reduce((a, b) => (parseInt(a) + parseInt(b)))

		chartDataReserve.value = {
			labels: arrLabel,
			datasets: [
				{
					label: ['예약'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.reserve_count),
					backgroundColor: '#1f77b4',
				},
				{
					label: ['예약취소'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.reserve_cancel_count),
					backgroundColor: '#ff7f0e',
				},
				{
					label: ['미방문'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.reserve_no_visit),
					backgroundColor: '#2ca02c',
				},
				{
					label: ['방문'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.reserve_visit),
					backgroundColor: '#d62728',
				},
			],
		};

		chartDataSale.value = {
			labels: arrLabel,
			datasets: [
				{
					label: ['총진료비'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.charge_price),
					backgroundColor: '#1f77b4',
				},
				{
					label: ['순매출액'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.sale_after_price),
					backgroundColor: '#ff7f0e',
				},
				{
					label: ['건당 매출액'],
					data: storeStatistics.weekdaySalesList.map((obj) => obj.cnt_price),
					backgroundColor: '#2ca02c',
				}
			],
		};

		flagGraphReserve.value = true
		flagGraphSale.value = true
		
		loading.value = false;
	});
};

let chartOptionsReserve = ref({
	responsive: true,
	onClick: (event, elements) => {
		if (elements.length > 0) {
			const index = elements[0].index;

		}
	},
	plugins: {
		legend: {
			display: true,
		},
	},
});

let chartOptionsSale = ref({
	responsive: true,
	onClick: (event, elements) => {
		if (elements.length > 0) {
			const index = elements[0].index;

		}
	},
	plugins: {
		legend: {
			display: true,
		},
	},
});
</script>

<template>
	<div class="statistics-weekday-sales-wrap">
		<SalesSearchCondition @execSearch="fnSearch" />

		<div class="flex mt-20">
			<div class="flex-1">
				<div class="graph-wrap">
					<h5>요일별 예약현황</h5>
					<Bar v-if="flagGraphReserve" id="my-chart-id" :options="chartOptionsReserve" :data="chartDataReserve" />
				</div>
			</div>
			<div class="flex-1">
				<div class="graph-wrap">
					<h5>요일별 매출현황</h5>
					<Bar v-if="flagGraphSale" id="my-chart-id" :options="chartOptionsSale" :data="chartDataSale" />
				</div>
			</div>
		</div>

		<!-- <div class="flex mt-20">
			<div class="flex-1">
				<div class="graph-wrap">
					<h5>요일별 예약현황</h5>
					<Line v-if="flagGraphReserve" id="my-chart-id" :options="chartOptionsReserve" :data="chartDataReserve" />
				</div>
			</div>
			<div class="flex-1">
				<div class="graph-wrap">
					<h5>요일별 매출현황</h5>
					<Line v-if="flagGraphSale" id="my-chart-id" :options="chartOptionsSale" :data="chartDataSale" />
				</div>
			</div>
		</div> -->

		<div class="section mt-20">
			<div class="list-wrap">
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
							<th rowspan="2">요일</th>
							<th colspan="4">예약</th>
							<th colspan="4">매출</th>
						</tr>
						<tr>
							<th>예약</th>
							<th>예약취소</th>
							<th>미방문</th>
							<th>방문</th>
							<th>매출건수</th>
							<th>총진료비</th>
							<th>순매출액</th>
							<th>건당 매출액</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="weekday in storeStatistics.weekdaySalesList">
							<td class="text-center">
								{{ stringUtil.toWeekday(weekday.weekday) }}
							</td>
							<td class="right">{{ stringUtil.comma(weekday.reserve_count) }}건</td>
							<td class="right">{{ stringUtil.comma(weekday.reserve_cancel_count) }}건</td>
							<td class="right">{{ stringUtil.comma(weekday.reserve_no_visit) }}건</td>
							<td class="right">{{ stringUtil.comma(weekday.reserve_visit) }}건</td>
							<td class="right">{{ stringUtil.comma(weekday.sale_count) }}건</td>
							<td class="right">{{ stringUtil.comma(weekday.charge_price) }}원</td>
							<td class="right">{{ stringUtil.comma(weekday.sale_after_price) }}원</td>
							<td class="right">{{ stringUtil.comma(weekday.cnt_price) }}원</td>
						</tr>
						<tr>
							<td class="back">
								합계
							</td>
							<td class="right back">{{ stringUtil.comma(sumReserveCount) }}건</td>
							<td class="right back">{{ stringUtil.comma(sumReserveCancelCount) }}건</td>
							<td class="right back">{{ stringUtil.comma(sumReserveNoVisit) }}건</td>
							<td class="right back">{{ stringUtil.comma(sumReserveVisit) }}건</td>
							
							<td class="right back">{{ stringUtil.comma(sumSaleCount) }}건</td>
							<td class="right back">{{ stringUtil.comma(sumChargePrice) }}</td>
							<td class="right back">{{ stringUtil.comma(sumSaleAfterPrice) }}</td>
							<td class="right back">{{ stringUtil.comma(sumCntPrice) }}</td>
						</tr>
					</tbody>
				</table>
			</div>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style>
.statistics-weekday-sales-wrap {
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
		border-collapse: separate;
		border-spacing: 0;

		border-left: 0;

		&.detail {
			width: 1500px;
		}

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
					background-color: #efefef;
				}
			}
		}

		tr {
			th,
			td {
				text-align: center;
				vertical-align: middle;
				border-bottom: 1px solid #000;
			}

			th:last-child,
			td:last-child {
				border-right: 1px solid #000000;
			}

			td.back {
				background-color: #efefef;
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
		/* overflow: auto;
		height: calc(100vh - 400px); */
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

	.graph-wrap {
		width: 100%;
		min-height: 300px;

		h5 {
			text-align: center;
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
</style>
