<script setup>
import { ref, onMounted, inject } from 'vue';
import { statisticsStore } from '@/stores/statistics';
import { settingStore } from '@/stores/setting';
import IconClose from '../icons/IconClose.vue';
import Loading from '../common/Loading.vue';

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeStatistics = statisticsStore();
const storeSetting = settingStore();

const loading = ref(false);

const init = obj => {
	loading.value = true;
	storeStatistics.getPeriodPaymentDetailList(obj).then(data => {
		setTimeout(() => {
			loading.value = false;
		}, 10);
	});
};

const emit = defineEmits(['modalClose']);
defineExpose({ init });
</script>

<template>
	<div class="statistics-sales-detail-payment-wrap">
		<div class="title-wrap">
			<div class="close">
				<IconClose v-on:click="emit('modalClose', {})" />
			</div>
		</div>
		<table class="item_detail">
			<colgroup>
				<col width="*" />
				<col width="50px" />
				<col width="80px" />
				<col width="80px" />
				<col width="80px" />
				<col width="80px" />
				<col width="80px" />
			</colgroup>
			<tbody>
				<tr>
					<th>진료항목</th>
					<th style="border-left: 1px solid #000000">횟수</th>
					<th style="border-left: 1px solid #000000">총진료비</th>
					<th style="border-left: 1px solid #000000">할인액</th>
					<th style="border-left: 1px solid #000000">순매출액</th>
					<th style="border-left: 1px solid #000000">상담자</th>
					<th style="border-left: 1px solid #000000">담당의</th>
				</tr>
				<tr v-for="detail in storeStatistics.periodPaymentDetailList">
					<td class="text-left">{{ detail.item_name }} - {{ detail.item_name_detail }}</td>
					<td style="border-left: 1px solid #000000">{{ stringUtil.comma(detail.item_count) }}</td>
					<td style="border-left: 1px solid #000000">{{ stringUtil.comma(detail.charge_price) }}</td>
					<td style="border-left: 1px solid #000000">{{ stringUtil.comma(detail.sale_price) }}</td>
					<td style="border-left: 1px solid #000000">{{ stringUtil.comma(detail.sale_after_price) }}</td>
					<td style="border-left: 1px solid #000000">
						{{ stringUtil.toCounselor(storeSetting.usrmngrData, detail.counselor_id) }}
					</td>
					<td style="border-left: 1px solid #000000">
						{{ stringUtil.toDoctor(storeSetting.doctorData, detail.doctor_id) }}
					</td>
				</tr>
			</tbody>
		</table>
		<Loading v-if="loading" />
	</div>
</template>

<style>
.statistics-sales-detail-payment-wrap {
	box-shadow: 9px 8px 18px 0px #000000;

	position: absolute;
	top: 160px;
	right: 130px;
	padding: 10px;
	border: 1px solid #000000;

	background-color: #ffffff;

	.title-wrap {
		text-align: right;
		padding: 0 0 5px 0;

		.close {
			cursor: pointer;
		}
	}

	table {
		border-top: 1px solid #000;
		border-left: 1px solid #000 !important;
		border-right: 1px solid #000;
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
}
</style>
