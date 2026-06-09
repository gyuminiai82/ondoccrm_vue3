<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { departmentStore } from '@/stores/department';
import { statisticsStore } from '@/stores/statistics';
import StatisticsSalesDetail from './StatisticsSalesDetail.vue';
import StatisticsSalesDay from './StatisticsSalesDay.vue';
import StatisticsSalesMonth from './StatisticsSalesMonth.vue';
import StatisticsSalesAge from './StatisticsSalesAge.vue';
import StatisticsSalesDoctor from './StatisticsSalesDoctor.vue';
import StatisticsSalesCounselor from './StatisticsSalesCounselor.vue';
import StatisticsSalesTreatementItem from './StatisticsSalesTreatementItem.vue';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';

import dayjs from 'dayjs';
import StatisticsSalesTherapist from './StatisticsSalesTherapist.vue';

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeSetting = settingStore();
const storeDepartment = departmentStore();
const storeStatistics = statisticsStore();

const today = dayjs().locale('ko');

const nowTab = ref('detail');

onMounted(() => { });
</script>

<template>
	<div class="statistics-data-period-wrap">
		<section class="mb-30 top-menu">
			<span v-on:click="nowTab = 'detail'" v-bind:class="nowTab == 'detail' ? 'active' : ''"> 매출내역 </span>
			<span v-on:click="nowTab = 'doctor'" v-bind:class="nowTab == 'doctor' ? 'active' : ''"> 담당의별 </span>
			<span v-on:click="nowTab = 'counselor'" v-bind:class="nowTab == 'counselor' ? 'active' : ''"> 상담자별 </span>
			<span v-on:click="nowTab = 'therapist'" v-bind:class="nowTab == 'therapist' ? 'active' : ''"> 치료사별 </span>
			<span v-on:click="nowTab = 'age'" v-bind:class="nowTab == 'age' ? 'active' : ''"> 연령대별 </span>
			<span v-on:click="nowTab = 'treatementItem'" v-bind:class="nowTab == 'treatementItem' ? 'active' : ''">
				진료항목별 </span>
		</section>

		<StatisticsSalesDetail v-if="nowTab == 'detail'" />
		<StatisticsSalesDoctor v-if="nowTab == 'doctor'" />
		<StatisticsSalesCounselor v-if="nowTab == 'counselor'" />
		<StatisticsSalesTherapist v-if="nowTab == 'therapist'" />
		<StatisticsSalesAge v-if="nowTab == 'age'" />
		<StatisticsSalesTreatementItem v-if="nowTab == 'treatementItem'" />

		<!-- <StatisticsSalesDay v-if="nowTab == 'day'" />
		<StatisticsSalesMonth v-if="nowTab == 'month'" /> -->
	</div>
</template>

<style scoped>
.statistics-data-period-wrap {
	.top-menu {
		margin: 10px 0 30px 0;

		span {
			display: inline-flex;
			padding: 0 10px;
			height: 50px;
			margin-right: 2px;
			justify-content: center;
			align-items: center;
			border: 1px solid #ccc;
			border-bottom: 0;
			border-radius: 5px;
			font-size: 20px;
			cursor: pointer;

			&.active {
				background: #ffffff;
				background: linear-gradient(0deg, rgba(255, 255, 255, 1) 0%, rgba(255, 250, 209, 1) 48%, rgba(255, 236, 28, 1) 100%);
			}
		}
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
