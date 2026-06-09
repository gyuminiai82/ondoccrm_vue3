<script setup>
import { ref, onMounted, inject } from 'vue';
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common';
import { usrmngrStore } from '@/stores/usrmngr';
import IconCircle from '@/components/icons/IconCircle.vue';
import NoAuth from '@/components/common/NoAuth.vue';
import Unpaid from '@/components/unpaid/Unpaid.vue';
import UnpaidPayment from '@/components/unpaid/UnpaidPayment.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCommon = commonStore();
const storeUsrmngr = usrmngrStore();

const arrListNum = [100, 50, 30, 20, 15, 10];
//const listNum = ref(storeMemo.memoListCount);

const paging = ref('');
const page = ref(1);
const sort = ref('memo_idx');
const sortDirection = ref('DESC');
const num = ref(0);
const memo = ref('');

const totalRecord = ref(''); //총 수
const totalPage = ref('');

const loading = ref(false);
const alertMessage = ref('');

const authMenu = ref(false);
const nowPage = ref('');

onMounted(() => {
	nowPage.value = 'unpaid';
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
	<div class="unpaid-page-wrap">
		<div class="menu-wrap">
			<ul>
				<li v-on:click="nowPage = 'unpaid'" v-bind:class="nowPage == 'unpaid' ? 'active' : ''"><IconCircle />&nbsp;미수내역</li>
				<li v-on:click="nowPage = 'unpaidPayment'" v-bind:class="nowPage == 'unpaidPayment' ? 'active' : ''"><IconCircle />&nbsp;미수결제내역</li>
			</ul>
		</div>
		<div class="content-wrap">
			<Unpaid v-if="nowPage === 'unpaid'" />
            <UnpaidPayment v-if="nowPage === 'unpaidPayment'" />
		</div>

		<NoAuth v-if="authMenu" />
	</div>
</template>

<style scoped>
.unpaid-page-wrap {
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
