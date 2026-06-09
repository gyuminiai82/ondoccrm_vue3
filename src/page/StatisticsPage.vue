<script setup>
import { ref, onMounted, inject } from 'vue';
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common';
import { usrmngrStore } from '@/stores/usrmngr';
import StatisticsSales from '@/components/statistics/StatisticsSales.vue';
import StatisticsReserve from '@/components/statistics/StatisticsReserve.vue';
import StatisticsItem from '@/components/statistics/StatisticsItem.vue';
import StatisticsPath from '@/components/statistics/StatisticsPath.vue';
import IconCircle from '@/components/icons/IconCircle.vue';
import { Bar } from 'vue-chartjs';
import NoAuth from '@/components/common/NoAuth.vue';
// import { Chart as ChartJS, Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale } from 'chart.js';

// ChartJS.register(Title, Tooltip, Legend, BarElement, CategoryScale, LinearScale);

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCommon = commonStore();
const storeUsrmngr = usrmngrStore();

// let chartData = ref({
// 	labels: ['January', 'February', 'March'],
// 	datasets: [{ label: 'Data One', data: [40, 20, 12] }],
// });

// let chartOptions = ref({
// 	responsive: true,
// });
const nowPage = ref('');
const authMenu = ref(false);

onMounted(() => {
	nowPage.value = 'sales';
	storeCommon.setPath(route.path.split('/')[1]);

	if (storeCommon.arrAuthMenu.length == 0) {
		storeUsrmngr.getAuthMenuList(storeCommon.memberId).then(data => {
			checkAuth();
		});
	} else {
		checkAuth();
	}
});

const checkAuth = () => {
	if (storeCommon.arrAuthMenu.filter(obj => obj.menu_code == storeCommon.path).length == 0) {
		authMenu.value = true;
	}
};
</script>

<template>
	<div class="statistics-page-wrap">
		<!-- <Bar id="my-chart-id" :options="chartOptions" :data="chartData" /> -->
		<div class="menu-wrap">
			<ul>
				<li v-on:click="nowPage = 'sales'" v-bind:class="nowPage == 'sales' ? 'active' : ''"><IconCircle />&nbsp;매출 통계</li>
				<li v-on:click="nowPage = 'reserve'" v-bind:class="nowPage == 'reserve' ? 'active' : ''"><IconCircle />&nbsp;내원 통계</li>
				<!-- <li v-on:click="nowPage = 'item'" v-bind:class="nowPage == 'item' ? 'active' : ''"><IconCircle />&nbsp;진료항목 통계</li> -->
			</ul>
		</div>
		<div class="content-wrap">
			<StatisticsSales v-if="nowPage === 'sales'" />
			<StatisticsPath v-if="nowPage === 'reserve'" />
			<!-- <StatisticsItem v-if="nowPage === 'item'" /> -->
		</div>

		<NoAuth v-if="authMenu" />
	</div>
</template>

<style scoped>
.statistics-page-wrap {
	position: relative;
	width: 100%;
	display: flex;

	padding: 10px;
	div {
		&.menu-wrap {
			flex: none;
			width: 140px;
			margin-left: 10px;
		}

		&.content-wrap {
			width: 100%;
		}
	}

	ul {
		padding: 0;

		li {
			display: flex;
			padding: 3px 0;
			align-items: center;
			list-style: none;
			cursor: pointer;

			&.active {
				font-weight: bold;
				color: #0071a1;
			}
			&:hover {
				font-weight: bold;
				color: #0071a1;
			}
		}
	}
}
</style>
