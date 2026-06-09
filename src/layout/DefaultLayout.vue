<script setup>
import * as bootstrap from 'bootstrap/dist/js/bootstrap.bundle';
import { ref, onMounted, onUnmounted, provide } from 'vue';
import { useRouter } from 'vue-router';
import { useRoute } from 'vue-router';
import { useCookies } from 'vue3-cookies';
import { commonStore } from '@/stores/common';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import IconCalendarColumn from '@/components/icons/IconCalendarColumn.vue';
import IconCalendarGrid from '@/components/icons/IconCalendarGrid.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';
import IconList from '@/components/icons/IconList.vue';
import IconClose from '@/components/icons/IconClose.vue';
import IconCircle from '@/components/icons/IconCircle.vue';
import NavMenu from '@/components/common//NavMenu.vue';

const { cookies } = useCookies();
const router = useRouter();
const route = useRoute();
const storeCommon = commonStore();
const pageTitle = ref('스케줄러');

const flagRefreshTime = ref(false);
const refreshTime = ref('');

const confirmMessage = ref('');
const alertMessage = ref('');

const fnGoPage = page => {
	if (page == 'treatementReserve') pageTitle.value = '진료예약';
	else if (page == 'operationSchedule') pageTitle.value = '스케줄러';
	else if (page == 'sms') pageTitle.value = '문자발송';
	else if (page == 'kakao') pageTitle.value = '카카오톡';
	else if (page == 'patient') pageTitle.value = '환자관리';
	else if (page == 'memo') pageTitle.value = '메모내역';
	else if (page == 'unpaid') pageTitle.value = '미수내역';
	else if (page == 'statistics') pageTitle.value = '통계';
	else if (page == 'setting') pageTitle.value = '환경설정';

	router.push('/' + page);
};

const fnClickLink = page => {
	router.push('/' + page);
};

const fnLogout = () => {
	cookies.remove('ondoccrm.loginCheck');
	cookies.remove('ondoccrm.memberMedroom');
	router.push('/login');
};

onMounted(() => {
	refreshTime.value = storeCommon.refreshTime;
	storeCommon.setRefreshCount(storeCommon.refreshTime);
	goRefreshCount();
});

onUnmounted(() => {
	clearTimeout(refreCountTimeout);
});

let refreCountTimeout = null;
const goRefreshCount = () => {
	clearTimeout(refreCountTimeout);
	if (storeCommon.refreshCount == 0) {
		refreCountTimeout = setTimeout(() => {
			storeCommon.setRefreshCount(storeCommon.refreshTime);
			goRefreshCount();
		}, 1000);
	} else {
		refreCountTimeout = setTimeout(() => {
			storeCommon.setRefreshCount(storeCommon.refreshCount - 1);
			goRefreshCount();
		}, 1000);
	}
};

const goResetRefreshCount = () => {
	clearTimeout(refreCountTimeout);
	storeCommon.setRefreshCount(0);

	goRefreshCount();
};

const setRefreshTime = () => {
	if (refreshTime.value < 10) {
		alertMessage.value = '10이상의 값만 입력하실 수 있습니다.';
		return;
	}
	storeCommon.setRefreshTime(refreshTime.value);
	//goResetRefreshCount();

	if(storeCommon.refreshCount > refreshTime.value) {storeCommon.setRefreshCount(refreshTime.value)}
	fnRefreshTimeStart();

	setTimeout(() => {
		flagRefreshTime.value = false;
	}, 1);
};

//count클릭시 설정 화면 표시하고 count 멈춤
const fnShowRefreshTime = (e) => {
	let ele = e.target;
	if(!ele.classList.contains('refreshCount')) return
	flagRefreshTime.value = true;
	
	fnRefreshTimePause();
	//clearTimeout(refreCountTimeout);
}

const fnRefreshTimePause = () => {
	//storeCommon.refreshCount	실제 카운트 되는 변수
	//refreshTime.value			카운트 세팅을 위한 input변수
	clearTimeout(refreCountTimeout);
	console.log('fnRefreshTimePause');
}

const fnRefreshTimeStart = () => {
	goRefreshCount();
	console.log('fnRefreshTimeStart');
}

// watch(() => storeCommon.fontSizeScale,
// (data) => {
//     console.log(data)
// })
provide('method', {fnRefreshTimePause, fnRefreshTimeStart})
</script>

<template>
	<div class="default-layout-wrap">
		<div class="topbar">
			<div class="menu-list-wrap">
				<button v-on:click="storeCommon.setFlagNavMenu(!storeCommon.flagNavMenu)">
					<IconList v-if="!storeCommon.flagNavMenu" /> <IconClose v-if="storeCommon.flagNavMenu" />
				</button>
			</div>
			<h1 v-on:click="fnClickLink('operationSchedule')">온닥 CRM</h1>
			<h2><IconCircle /> {{ pageTitle }}</h2>
			<div class="control-nav-wrap" v-if="storeCommon.path == 'operationSchedule' || storeCommon.path == 'treatementReserve'">
				<!--button v-on:click="storeCommon.setFontSizeScale(1)" v-bind:class="(storeCommon.fontSizeScale==1) ? 'checked': ''">
                    1
                </button>
                <button v-on:click="storeCommon.setFontSizeScale(1.1)" v-bind:class="(storeCommon.fontSizeScale==1.1) ? 'checked': ''">
                    2
                </button>
                <button v-on:click="storeCommon.setFontSizeScale(1.2)" v-bind:class="(storeCommon.fontSizeScale==1.2) ? 'checked': ''">
                    3
                </button>
                <button v-on:click="storeCommon.setFontSizeScale(1.3)" v-bind:class="(storeCommon.fontSizeScale==1.3) ? 'checked': ''">
                    4
                </button>
                <button v-on:click="storeCommon.setFontSizeScale(1.4)" v-bind:class="(storeCommon.fontSizeScale==1.4) ? 'checked': ''" class="mr-50">
                    5
                </button-->
				<button
					v-on:click="storeCommon.setFlagCalendar(!storeCommon.flagCalendar)"
					v-bind:class="!storeCommon.flagCalendar ? 'checked' : ''"
				>
					<IconCalendarGrid />
				</button>
				<button
					v-on:click="storeCommon.setFlagCalendarColumn(!storeCommon.flagCalendarColumn)"
					v-bind:class="!storeCommon.flagCalendarColumn ? 'checked' : ''"
					class="mr-50"
				>
					<IconCalendarColumn />
				</button>

				<select name="calType" id="calType" style="margin-right: 10px;" v-model="storeCommon.calType" v-on:change="storeCommon.setCalType(storeCommon.calType)">
					<option value="day">일별</option>
					<option value="month">월별</option>
				</select>

				<span class="refreshCount" v-on:click="fnShowRefreshTime">
					{{ storeCommon.refreshCount }}
					<div class="setRefreshTime" v-if="flagRefreshTime">
						<input type="number" v-model="refreshTime" @keyup.enter="setRefreshTime" />
						<button v-on:click="setRefreshTime">적용</button>
					</div>
				</span>
				<button v-on:click="goResetRefreshCount">
					<IconRefresh />
				</button>
			</div>
			<div class="control-menu">
				{{ storeCommon.hospital.hospitalName }} / {{ storeCommon.memberName }}님
				<button v-on:click="confirmMessage = '로그아웃을 실행하시겠습니까?'">
					로그아웃
					<svg
						xmlns="http://www.w3.org/2000/svg"
						width="16"
						height="16"
						fill="currentColor"
						class="bi bi-box-arrow-right"
						viewBox="0 0 16 16"
					>
						<path
							fill-rule="evenodd"
							d="M10 12.5a.5.5 0 0 1-.5.5h-8a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h8a.5.5 0 0 1 .5.5v2a.5.5 0 0 0 1 0v-2A1.5 1.5 0 0 0 9.5 2h-8A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h8a1.5 1.5 0 0 0 1.5-1.5v-2a.5.5 0 0 0-1 0z"
						/>
						<path
							fill-rule="evenodd"
							d="M15.854 8.354a.5.5 0 0 0 0-.708l-3-3a.5.5 0 0 0-.708.708L14.293 7.5H5.5a.5.5 0 0 0 0 1h8.793l-2.147 2.146a.5.5 0 0 0 .708.708z"
						/>
					</svg>
				</button>
			</div>
		</div>
		<div class="layout-content">
			<NavMenu v-if="storeCommon.flagNavMenu" @goPage="fnGoPage" />

			<slot></slot>
		</div>
		<footer>COPYRIGHT ⓒ (주)다솜메디케어 ALL RIGHTS RESERVED.</footer>

		<ModalConfirm
			v-if="confirmMessage"
			dynamicId="modalConfirm"
			:msg="confirmMessage"
			@modalClose="confirmMessage = ''"
			@exYes="fnLogout"
		/>

		<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />
	</div>
</template>

<style scoped>
.default-layout-wrap {
	.topbar {
		box-shadow: 0px 1px 1px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);
		background-color: #34699a;
		display: flex;
		align-items: center;
		height: 40px;
        position: sticky;
        top: 0;
        z-index: 100;

		.menu-list-wrap {
			padding: 0 10px;

			button {
				display: flex;
				align-items: center;
				justify-content: center;

				width: 30px;
				height: 26px;
				margin-right: 3px;
				border-radius: 3px;
				color: #000;
				font-size: 18px;

				&.checked {
					color: #fff;
					background-color: #006e9d;
				}

				&:hover {
					text-decoration: underline;
				}
			}
		}

		h1 {
			width: 120px;
			font-size: 20px;
			line-height: 30px;
			vertical-align: middle;
			margin: 0;
			color: #fff;

			cursor: pointer;
		}

		h2 {
			flex: 1 1 0;
			width: 150px;
			font-size: 18px;
			line-height: 30px;
			vertical-align: middle;
			margin: 0;
			color: #fff;
		}

		.menu-wrap {
			display: flex;
			width: 100%;
			flex: 1 1 0;
			text-align: center;
			padding: 5px;

			button {
				margin: 0 5px;
			}

			.btn {
				font-size: 14px;
				padding: 2px 10px;
				color: #fff;
				&:hover {
					text-decoration: underline;
				}
			}

			.active {
				text-decoration: underline;
			}
		}

		.control-nav-wrap {
			flex: 1 1 0;
			display: flex;
			justify-content: end;
			margin-right: 20px;

			button {
				display: flex;
				align-items: center;
				justify-content: center;

				width: 26px;
				height: 26px;
				margin-right: 3px;

				&.checked {
					color: #fff;
					background-color: #006e9d;
				}

				&.mr-50 {
					margin-right: 50px;
				}
			}

			span {
				display: inline-block;
				width: 40px;
				height: 24px;

				margin-top: 1px;

				text-align: center;
				border: 1px solid #ccc;
				border-radius: 3px;
				background-color: #fff;
			}

			.refreshCount {
				position: relative;
				cursor: pointer;

				.setRefreshTime {
					z-index: 99;
					position: absolute;
					display: flex;
					left: 0;
					bottom: 0;
					padding: 10px;
					border: 1px solid #000;
					border-radius: 5px;

					background-color: #fff;
					transform: translate(-50%, 110%);
					input {
						margin: 0 10px;
						text-align: center;
						width: 60px;
						border: 1px solid #000;
					}

					button {
						width: 50px;
						background-color: #fff;
					}
				}
			}
		}

		.control-menu {
			flex: none;

			padding: 0 10px;
			text-align: right;
			color: #fff;
			font-size: 14px;

			span {
				cursor: pointer;
				margin-left: 10px;
			}
		}
	}

	.layout-content {
		display: flex;
	}

	footer {
		z-index: 999999999;
		position: fixed;
		left: 0;
		bottom: 0;

		width: 100%;
		padding: 3px;

		text-align: right;
		font-size: 12px;

		background-color: #000;
		color: #fff;
	}
}

button {
	background-color: #fdf5aa;
}
</style>
