<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { departmentStore } from '@/stores/department';
import { statisticsStore } from '@/stores/statistics';
import StatisticsReserveDay from './StatisticsReserveDay.vue';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';

import dayjs from 'dayjs';

const stringUtil = inject('stringUtil');
const util = inject('util');

const storeSetting = settingStore();
const storeDepartment = departmentStore();
const storeStatistics = statisticsStore();

const today = dayjs().locale('ko');

const nowTab = ref('day');

onMounted(() => {});
</script>

<template>
	<div class="statistics-reserve-wrap">
		<section class="mb-30 top-menu">
			<span v-on:click="nowTab = 'day'" v-bind:class="nowTab == 'day' ? 'active' : ''"> 일별 </span>
			<span v-on:click="nowTab = 'month'" v-bind:class="nowTab == 'month' ? 'active' : ''"> 월별 </span>
		</section>

		<StatisticsReserveDay />
	</div>
</template>

<style scoped>
.statistics-reserve-wrap {
	.top-menu {
		margin: 10px 0 30px 0;
		span {
			display: inline-flex;
			width: 80px;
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
