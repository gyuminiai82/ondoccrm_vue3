<script setup>
import { ref, onMounted, inject } from 'vue';
import { statisticsStore } from '@/stores/statistics';
import { settingStore } from '@/stores/setting';
import SalesSearchCondition from './SalesSearchCondition.vue';
import Loading from '../common/Loading.vue';
import { Line } from 'vue-chartjs';
import { Bar } from 'vue-chartjs';
import dayjs from "dayjs"
import { Chart as ChartJS, Title, Tooltip, Legend, PointElement, LineElement, BarElement, CategoryScale, LinearScale } from 'chart.js';

ChartJS.register(Title, Tooltip, Legend, BarElement, PointElement, LineElement, CategoryScale, LinearScale);

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeStatistics = statisticsStore();
const storeSetting = settingStore();

const loading = ref(false);
const itemLoading = ref(false);

const itemList = ref([]);
let arrItemNameValue = ref([]);

onMounted(() => {
	storeStatistics.itemSearchList = [];
});

let arrLabel = [];
let arrCount = [];
let arrChargePrice = [];
let arrSalePrice = [];
let arrSaleAfterPrice = [];

const sumCount = ref(0)
const sumChargePrice = ref(0)
const sumSalePrice = ref(0)
const sumSaleAfterPrice = ref(0)

let formSearch = null;

const fnSearch = obj => {
	itemList.value = []
	sumItemCount.value = 0
	sumItemChargePrice.value = 0
	sumItemSalePrice.value = 0
	sumItemSaleAfterPrice.value = 0
	formSearch = { ...obj };

	loading.value = true;
	flagGraph.value = false;
	arrLabel = [];
	arrCount = [];
	arrChargePrice = [];
	arrSalePrice = [];
	arrSaleAfterPrice = [];
	storeStatistics.getCounselorList(obj).then(data => {
		data.forEach(itemObj => {
			arrCount.push(itemObj.count);
			arrChargePrice.push(itemObj.charge_price)
			arrSalePrice.push(itemObj.sale_price)
			arrSaleAfterPrice.push(itemObj.sale_after_price);
			arrLabel.push(stringUtil.toCounselor(storeSetting.usrmngrData, itemObj.id));
		});

		try {
			sumCount.value = arrCount.reduce((a, b) => (parseInt(a) + parseInt(b)))
			sumChargePrice.value = arrChargePrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
			sumSalePrice.value = arrSalePrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
			sumSaleAfterPrice.value = arrSaleAfterPrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
		} catch (error) {
			sumCount.value = 0
			sumChargePrice.value = 0
			sumSalePrice.value = 0
			sumSaleAfterPrice.value = 0
		}

		chartData.value = {
			labels: arrLabel,
			datasets: [
				{
					label: '순매출액',
					data: arrSaleAfterPrice,
					backgroundColor: [
						'#1f77b4',
						'#ff7f0e',
						'#2ca02c',
						'#d62728',
						'#9467bd',
						'#8c564b',
						'#e377c2',
						'#7f7f7f',
						'#bcbd22',
						'#17becf',
						'#76d7c4',
						'#b5e7a0',
						'#ffb347',
						'#ff6f61',
						'#c39bd3',
					],
				},
			],
		};

		setTimeout(() => {
			flagGraph.value = true;
		}, 10);

		loading.value = false;
	});
};

let chartData = ref({});
let counselor_id = null
let progressTitle = ref("")

let chartOptions = ref({
	responsive: true,
	onClick: (event, elements) => {
		if (elements.length > 0) {
			const index = elements[0].index;
			//console.log('Clicked on:', chartData.value.labels[index]);

			progressTitle.value = chartData.value.labels[index]

			let counselor_id = stringUtil.toCounselorId(storeSetting.usrmngrData, chartData.value.labels[index]);

			arrItemNameValue.value = [];

			itemLoading.value = true;
			storeStatistics
				.getItemSearchList({ ...formSearch, gubun: 'counselor', age: '', doctor_id: '', counselor_id: counselor_id, therapist_id: '', item_name: '' })
				.then(data => {
					let arrItemName = [];
					data.forEach(obj => {
						arrItemName.push(obj.item_name);
					});

					arrItemNameValue.value = [...new Set(arrItemName)];

					itemList.value = data;
					itemLoading.value = false;

					viewSumItem(itemList.value);
				});

				progressCounselor({counselor_id: counselor_id, name: ''});
		}
	},
	plugins: {
		legend: {
			display: false,
		},
	},
});

const sumItemCount = ref(0)
const sumItemChargePrice = ref(0)
const sumItemSalePrice = ref(0)
const sumItemSaleAfterPrice = ref(0)

const viewSumItem = (itemList) => {
	let arrItemCount = [];
	let arrItemChargePrice = [];
	let arrItemSalePrice = [];
	let arrItemSaleAfterPrice = [];

	itemList.forEach((item) => {
		arrItemCount.push(item.item_count);
		arrItemCount.push(item.item_count);
		arrItemChargePrice.push(item.charge_price);
		arrItemSalePrice.push(item.sale_price);
		arrItemSaleAfterPrice.push(item.sale_after_price);
		// arrItemChargePrice.push(item.charge_price * item.item_count);
		// arrItemSalePrice.push(item.sale_price * item.item_count);
		// arrItemSaleAfterPrice.push(item.sale_after_price * item.item_count);
	})

	sumItemCount.value = itemList.length
	sumItemChargePrice.value = arrItemChargePrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
	sumItemSalePrice.value = arrItemSalePrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
	sumItemSaleAfterPrice.value = arrItemSaleAfterPrice.reduce((a, b) => (parseInt(a) + parseInt(b)))
}

const fnItemChange = val => {
	if (val === '') {
		itemList.value = storeStatistics.itemSearchList;
		return;
	}

	itemList.value = storeStatistics.itemSearchList.filter(obj => {
		return obj.item_name == val;
	});

	viewSumItem(itemList.value);
};

const flagGraph = ref(false);
const flagGraphProgress = ref(false);

const progressCounselor = (obj) => {
	flagGraphProgress.value = false
    storeStatistics
    .getCounselorProgressList({ doctor_id: '', counselor_id: obj.counselor_id, therapist_id: '', item_name: obj.name})
    .then(data => {
		let arrLabel = []
		let arrData = []
		let month = dayjs()
		for(let i=5; i>=0; i--) {
			let monthNum = month.subtract(i, 'month').format('YYYYMM')
			arrLabel.push(stringUtil.toMonth(monthNum))

			let price = ((data.find(obj => obj.month == monthNum)) ? (data.find(obj => obj.month == monthNum)) : {sale_after_price: 0}).sale_after_price

			arrData.push(parseInt(price))
		}

		chartDataProgress.value = {
			labels: arrLabel,
			datasets: [
				{
					label: '순매출액',
					data: arrData,
					backgroundColor: [
						'#1f77b4',
						'#ff7f0e',
						'#2ca02c',
						'#d62728',
						'#9467bd',
						'#8c564b',
						'#e377c2',
						'#7f7f7f',
						'#bcbd22',
						'#17becf',
						'#76d7c4',
						'#b5e7a0',
						'#ffb347',
						'#ff6f61',
						'#c39bd3',
					],
				},
			],
		};

		setTimeout(() => {
			flagGraphProgress.value = true
		}, 10)

		setTimeout(() => {
			window.scrollTo({top:document.body.scrollHeight, left:0, behavior:'smooth'})
		}, 100)
    });
}

let chartDataProgress = ref({});

let chartOptionsProgress = ref({
	responsive: false,
	onClick: (event, elements) => {
		if (elements.length > 0) {
			const index = elements[0].index;
			//console.log('Clicked on:', chartData.value.labels[index]);
			
		}
	},
	plugins: {
		legend: {
			display: false,
		},
	},
});
</script>

<template>
	<div class="statistics-sales-doctor-wrap">
		<SalesSearchCondition @execSearch="fnSearch" />

		<div class="flex mt-30 relative">
			<div class="graph-wrap">
				<Bar v-if="flagGraph" id="my-chart-id" :options="chartOptions" :data="chartData" />
			</div>

			<div class="list-wrap mt-10">
				<table class="table table-bordered" style="border-top: 1px solid #000;">
					<colgroup>
						<col width="150px" />
						<col width="80px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
					</colgroup>
					<tbody>
						<tr>
							<td class="back center"><strong>합계</strong></td>
							<td class="center">
								{{ stringUtil.comma(sumCount) }}건
							</td>
							<td class="right">
								{{ stringUtil.comma(sumChargePrice) }}
							</td>
							<td class="right">
								{{ stringUtil.comma(sumSalePrice) }}
							</td>
							<td class="right">
								{{ stringUtil.comma(sumSaleAfterPrice) }}
							</td>
						</tr>
					</tbody>
				</table>

				<table class="table table-bordered">
					<colgroup>
						<col width="150px" />
						<col width="80px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
					</colgroup>
					<thead>
						<tr>
							<th>상담자</th>
							<th>건수</th>
							<th>총진료비</th>
							<th>할인액</th>
							<th>순매출액</th>
						</tr>
					</thead>
					<tbody>
						<tr v-for="list in storeStatistics.counselorList">
							<td class="center">{{ stringUtil.toCounselor(storeSetting.usrmngrData, list.id) }}</td>
							<td class="center">{{ list.count }}건</td>
							<td class="right">{{ stringUtil.comma(list.charge_price) }}</td>
							<td class="right">{{ stringUtil.comma(list.sale_price) }}</td>
							<td class="right">{{ stringUtil.comma(list.sale_after_price) }}</td>
						</tr>
					</tbody>
				</table>
			</div>

			<Loading v-if="loading" />
		</div>

		<div class="mt-30 mb-30 etc relative">
			<div class="text-right">
				<select style="margin-right: 20px; min-width: 160px" v-on:change="fnItemChange($event.target.value)">
					<option value="">전체</option>
					<option v-for="value in arrItemNameValue" v-bind:value="value">{{ value }}</option>
				</select>
			</div>
			<div class="item-list mt-10">
				<table class="table table-bordered" style="width: 1280px; border-top: 1px solid #000;">
					<colgroup>
						<col width="400px" />
						<col width="95px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
						<col width="80px" />
						<col width="80px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
					</colgroup>
					<tbody>
						<tr>
							<td class="center back"><strong>합계</strong></td>
							<td class="right">
								{{ stringUtil.comma(sumItemCount) }}건
							</td>
							<td class="right">
								{{ stringUtil.comma(sumItemChargePrice) }}
							</td>
							<td class="right">
								{{ stringUtil.comma(sumItemSalePrice) }}
							</td>
							<td class="right">
								{{ stringUtil.comma(sumItemSaleAfterPrice) }}
							</td>
							<td colspan="5" class="back"></td>
						</tr>
					</tbody>
				</table>

				<table class="table table-bordered" style="width: 1280px">
					<colgroup>
						<col width="100px" />
						<col width="400px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
						<col width="80px" />
						<col width="80px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
						<col width="110px" />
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
						</tr>
					</thead>
					<tbody>
						<tr v-for="item in itemList">
							<td class="center">{{ stringUtil.toDate(item.payment_date) }}</td>
							<td>{{ item.item_name }} - {{ item.item_name_detail }}</td>
							<td class="right">{{ stringUtil.comma(item.charge_price) }}</td>
							<td class="right">{{ stringUtil.comma(item.sale_price) }}</td>
							<td class="right">{{ stringUtil.comma(item.sale_after_price) }}</td>
							<td class="center">{{ item.tax_yn }}</td>
							<td class="center">{{ item.item_count }}</td>
							<td class="center">
								{{ stringUtil.toIdName(item.receptionist_id, 'xur_id',
									storeSetting.usrmngrData).xur_name }}
							</td>
							<td class="center">
								{{ stringUtil.toIdName(item.counselor_id, 'xur_id', storeSetting.usrmngrData).xur_name
								}}
							</td>
							<td class="center">
								{{ stringUtil.toIdName(item.therapist_id, 'xur_id', storeSetting.usrmngrData).xur_name
								}}
							</td>
							<td class="center">
								{{ stringUtil.toIdName(item.doctor_id, 'bdt_license',
									storeSetting.doctorData).bdt_docname }}
							</td>
						</tr>
						<tr v-if="storeStatistics.itemSearchList.length == 0">
							<td colspan="11" class="center">선택된 내역이 없습니다.</td>
						</tr>
					</tbody>
				</table>
			</div>

			<h2 v-if="flagGraphProgress">
				{{progressTitle}} 
				<span>님의 매출내역(6개월)</span>
			</h2>
			<div class="graph-wrap">
				<div class="progress-chart">
					<Line :width="1300" :height="200" v-if="flagGraphProgress" id="progress-chart" :options="chartOptionsProgress" :data="chartDataProgress" />
				</div>
			</div>

			<Loading v-if="itemLoading" />
		</div>
	</div>
</template>

<style scoped>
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

		td.back {
			background-color: #efefef;
		}
	}
}

.flex {
	display: flex;
	gap: 20px;
}

h2 {
	font-size: 1.2rem;
	span {
		font-weight: normal;
	}
}

.graph-wrap {
	width: 700px;
	max-width: 1000px;

	.progress-chart {
		width: 100%;
	}
}

.mt-10 {
	margin-top: 10px;
}

.mt-30 {
	margin-top: 30px;
}

.mb-30 {
	margin-bottom: 30px;
}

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

.etc {
	max-width: 1300px;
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
	height: 340px;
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

.item-list {
	overflow-y: scroll;
	max-height: 340px;
	margin-bottom: 30px;
}
</style>
