import { createRouter, createWebHistory } from 'vue-router';

import DefaultLayout from '@/layout/DefaultLayout.vue';

const router = createRouter({
	history: createWebHistory(import.meta.env.BASE_URL),
	routes: [
		{
			path: '/',
			name: 'init',
			component: () => import('../page/InitPage.vue'),
		},
		{
			path: '/install',
			name: 'Install',
			component: () => import('../page/InstallPage.vue'),
		},
		{
			path: '/login',
			name: 'Login',
			component: () => import('../page/LoginPage.vue'),
		},
		{
			path: '/dashboard',
			name: 'Dashboard',
			component: () => import('../page/DashboardPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/treatementReserve',
			name: 'TreatementReserve',
			component: () => import('../page/TreatementReservePage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/operationSchedule',
			name: 'OperationSchedule',
			component: () => import('../page/OperationSchedulePage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/sms',
			name: 'Sms',
			component: () => import('../page/SmsPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/patient',
			name: 'Patient',
			component: () => import('../page/PatientPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/memo',
			name: 'Memo',
			component: () => import('../page/MemoPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/unpaid',
			name: 'Unpaid',
			component: () => import('../page/UnpaidPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/statistics',
			name: 'Statistics',
			component: () => import('../page/StatisticsPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			path: '/setting',
			name: 'Setting',
			component: () => import('../page/SettingPage.vue'),
			meta: { layout: DefaultLayout },
		},

		{
			path: '/kakao',
			name: 'Kakao',
			component: () => import('../page/KakaoPage.vue'),
			meta: { layout: DefaultLayout },
		},
		{
			//연습용 url
			path: '/example',
			name: 'Example',
			component: () => import('../page/ExamplePage.vue'),
			meta: { layout: DefaultLayout },
		},
	],
});

export default router;
