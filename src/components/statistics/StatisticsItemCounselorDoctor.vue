<script setup>
import { ref, onMounted, inject } from 'vue';
import { statisticsStore } from '@/stores/statistics';
import { settingStore } from '@/stores/setting';
import SalesSearchCondition from './SalesSearchCondition.vue';
import Loading from '../common/Loading.vue';

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeStatistics = statisticsStore();
const storeSetting = settingStore();

const loading = ref(false);

const dataLoading = () => {
	try {
		storeSetting.usrmngrData.forEach(() => { });
		storeSetting.doctorData.forEach(() => { });
	} catch (error) {
		storeSetting
			.getUsrmngr()
			.then(obj => { })
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.usrmngrData = ref([]);
			});

		storeSetting
			.getDoctor()
			.then(obj => {
				storeSetting.doctorList = obj;
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.doctorData = ref([]);
			})
			.finally(() => { });

		return false;
	}
	return true;
};

let tempCount = 0;
onMounted(() => {
	const dataLoadingComplete = () => {
		if (dataLoading()) {
			console.log('complete');
		} else {
			tempCount++;
			if (tempCount > 5) return;
			setTimeout(() => {
				dataLoadingComplete();
			}, 500);
		}
	};

	dataLoadingComplete();
});

const fnSearch = obj => {
	loading.value = true;
	storeStatistics.getCounselorList(obj);
	storeStatistics.getDoctorList(obj).then(data => {
		loading.value = false;
	});
};
</script>

<template>
	<div class="statistics-item-counselorDoctor-wrap">
		<SalesSearchCondition @execSearch="fnSearch" />

		<div class="flex mt-30">
			<section>
				<div class="section">
					<h2>상담자별</h2>
					<div class="list-wrap">
						<table class="table table-bordered">
							<colgroup>
								<col width="*" />
								<col width="60px" />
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
									<td class="center">{{ stringUtil.toCounselor(storeSetting.usrmngrData, list.id) }}
									</td>
									<td class="center">{{ list.count }}건</td>
									<td class="right">{{ stringUtil.comma(list.charge_price) }}원</td>
									<td class="right">{{ stringUtil.comma(list.sale_price) }}원</td>
									<td class="right">{{ stringUtil.comma(list.sale_after_price) }}원</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</section>

			<section>
				<div class="section">
					<h2>담당의별</h2>
					<div class="list-wrap">
						<table class="table table-bordered">
							<colgroup>
								<col width="*" />
								<col width="60px" />
								<col width="110px" />
								<col width="110px" />
								<col width="110px" />
							</colgroup>
							<thead>
								<tr>
									<th>담당의</th>
									<th>건수</th>
									<th>총진료비</th>
									<th>할인액</th>
									<th>순매출액</th>
								</tr>
							</thead>
							<tbody>
								<tr v-for="list in storeStatistics.doctorList">
									<td class="center">{{ stringUtil.toDoctor(storeSetting.doctorData, list.id) }}</td>
									<td class="center">{{ list.count }}건</td>
									<td class="right">{{ stringUtil.comma(list.charge_price) }}원</td>
									<td class="right">{{ stringUtil.comma(list.sale_price) }}원</td>
									<td class="right">{{ stringUtil.comma(list.sale_after_price) }}원</td>
								</tr>
							</tbody>
						</table>
					</div>
				</div>
			</section>
		</div>

		<Loading v-if="loading" />
	</div>
</template>

<style>
.statistics-item-counselorDoctor-wrap {
	.flex {
		display: flex;
		gap: 10px;

		section {
			flex: 1 1 0;
		}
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

.mt-30 {
	margin-top: 30px;
}
</style>
