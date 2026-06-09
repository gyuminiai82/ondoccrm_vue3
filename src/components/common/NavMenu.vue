<script setup>
import { useRouter, useRoute } from 'vue-router';
import { onMounted } from 'vue';
import { settingStore } from '@/stores/setting';
import IconCircle from '@/components/icons/IconCircle.vue';
import IconGear from '../icons/IconGear.vue';

const router = useRouter();
const route = useRoute();
const storeSetting = settingStore();

const fnClickLink = page => {
	document.querySelectorAll('.nav-menu-wrap ul li').forEach(ele => {
		ele.classList.remove('active');
	});
    if(document.querySelector('.menu-setting')) document.querySelector('.menu-setting').classList.remove('active');

	if (document.querySelector('.menu-' + page)) document.querySelector('.menu-' + page).classList.add('active');
	//상단메뉴 active END

	emit('goPage', page);
};

const emit = defineEmits(['goPage']);

onMounted(() => {
    // URL 분석하여 active 클래스 자동 적용
    if (route.path) {
        // 경로에서 첫 번째 세그먼트 추출 (예: /operationSchedule -> operationSchedule)
        const path = route.path.split('/')[1] || route.path.replace('/', '');
        
        // 해당 클래스를 가진 요소 찾기
        const target = document.querySelector('.menu-' + path);
        
        // 기존 active 모두 제거
        document.querySelectorAll('.nav-menu-wrap ul li').forEach(ele => {
            ele.classList.remove('active');
        });
        if(document.querySelector('.menu-setting')) document.querySelector('.menu-setting').classList.remove('active');

        // 타겟 활성화
        if (target) {
            target.classList.add('active');
        }
    }
});
</script>

<template>
	<div class="nav-menu-wrap">
		<ul>
			<!--li class="menu-treatementReserve" v-on:click="fnClickLink('treatementReserve')"><IconCircle />&nbsp;진료예약</li-->
			<li class="menu-operationSchedule" v-on:click="fnClickLink('operationSchedule')"><IconCircle />&nbsp;스케줄러</li>
			<li class="menu-sms" v-if="storeSetting.smsUseYn === 'Y'" v-on:click="fnClickLink('sms')"><IconCircle />&nbsp;문자발송</li>
			<li class="menu-kakao" v-if="storeSetting.smsKakaoUseYn === 'Y'" v-on:click="fnClickLink('kakao')"><IconCircle />&nbsp;카카오톡</li>
			<li class="menu-patient" v-on:click="fnClickLink('patient')"><IconCircle />&nbsp;환자목록</li>
			<li class="menu-memo" v-on:click="fnClickLink('memo')"><IconCircle />&nbsp;메모내역</li>
			<li class="menu-unpaid" v-on:click="fnClickLink('unpaid')"><IconCircle />&nbsp;미수내역</li>
			<li class="menu-statistics" v-on:click="fnClickLink('statistics')"><IconCircle />&nbsp;경영분석</li>
		</ul>
		<div class="menu-setting"><IconGear /> <span v-on:click="fnClickLink('setting')">환경설정</span></div>
	</div>
</template>

<style scoped>
.nav-menu-wrap {
	flex: none;
	width: 150px;
	display: flex;
	flex-direction: column;
	/* justify-content: space-between; removed to fix position */
    position: relative; 

	padding: 10px 20px 50px 20px;

	border-top: 1px solid #000;
	border-right: 1px solid #000;
	border-radius: 0 10px 0 0;
	background-color: #fdf5aa;

	/* min-height: calc(100vh - 60px); */
    height: calc(100vh - 40px);
    position: sticky;
    top: 40px;

	ul {
		list-style: none;
		padding: 0;

		li {
			display: flex;
			padding: 12px 15px;
			margin-bottom: 15px;
			align-items: center;
			border-radius: 12px;
			background: #fdf5aa;
			border: 1px solid #AEA771;
			/* box-shadow removed for default state */
			transition: all 0.3s ease;
			color: #333;

			&.active {
				font-weight: bold;
				color: #0071a1;
				border-color: #8D8650;
				/* 3D effect only when active */
				box-shadow: 3px 3px 6px #d7d090,
					-3px -3px 6px #ffffc4;
			}
			&:hover {
				font-weight: bold;
				color: #0071a1;
				transform: translateY(-1px);
				border-color: #8D8650;
				/* Subtle lift on hover */
				box-shadow: 2px 2px 4px #d7d090,
					-2px -2px 4px #ffffc4;
			}

			cursor: pointer;
		}
	}

	div {
        /* Fixed position at bottom */
        position: absolute;
        bottom: 50px;
        left: 20px;
        width: 110px; /* 150px width - 40px padding */
        
		display: flex;
		align-items: center;
		padding: 12px 15px;
		/* margin-top: 20px; removed as flex space-between handles it */
		border-radius: 12px;
		background: #fdf5aa;
		border: 1px solid #AEA771;
		/* box-shadow removed */
		transition: all 0.3s ease;
		color: #333;

		span {
			padding-left: 5px;
		}

        &.active {
            font-weight: bold;
            color: #0071a1;
            border-color: #8D8650;
            box-shadow: 3px 3px 6px #d7d090, -3px -3px 6px #ffffc4;
        }

		&:hover {
			font-weight: bold;
			color: #0071a1;
			transform: translateY(-1px);
			border-color: #8D8650;
			box-shadow: 2px 2px 4px #d7d090,
				-2px -2px 4px #ffffc4;
		}

		cursor: pointer;
	}
}
</style>
