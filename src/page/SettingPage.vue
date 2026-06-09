<script setup>
import { ref, onMounted, inject } from 'vue';
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common';
import { usrmngrStore } from '@/stores/usrmngr';
import SettingDefaultInformation from '@/components/setting/SettingDefaultInformation.vue';
import SettingDepartment from '@/components/setting/SettingDepartment.vue';
import SettingColor from '@/components/setting/SettingColor.vue';
import SettingUsrmngr from '@/components/setting/SettingUsrmngr.vue';
import SettingDoctor from '@/components/setting/SettingDoctor.vue';
import SettingGroupAuth from '@/components/setting/SettingGroupAuth.vue';
import SettingTreatementItem from '@/components/setting/SettingTreatementItem.vue';
import SettingSms from '@/components/setting/SettingSms.vue';
import SettingSmsBoilerplate from '@/components/setting/SettingSmsBoilerplate.vue';
import SettingKakao from '@/components/setting/SettingKakao.vue';
import SettingKakaoBrandForm from '@/components/setting/SettingKakaoBrandForm.vue';
import SettingMunjin from '@/components/setting/SettingMunjin.vue';
import NoAuth from '@/components/common/NoAuth.vue';
import SettingUsrmngrSelect from '@/components/setting/SettingUsrmngrSelect.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import IconCircle from '@/components/icons/IconCircle.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCommon = commonStore();
const storeUsrmngr = usrmngrStore();

const nowPage = ref('');

const alertMessage = ref('');

const authMenu = ref(false);

onMounted(() => {
	nowPage.value = 'defaultInformation';
	storeCommon.setPath(route.path.split('/')[1]);

	if (storeCommon.arrAuthMenu.length == 0) {
		storeUsrmngr.getAuthMenuList(storeCommon.memberId).then(data => {
			checkAuth();
		});
	} else {
		checkAuth();
	}

	// if (storeCommon.memberGrade == '09') {
	// 	nowPage.value = 'defaultInformation';
	// }
	// //"xur_grade" char(2) NULL,
	// // 소속그룹 01:진료의 02:외래간호사(접수자) 03:병동간호사 04:진료지원 05:원무과 06:심사과 07:사회복지사 08:예약상담(상담자) 09:병원관리자,10:정신건강 사회복지
});

const checkAuth = () => {
	if (storeCommon.arrAuthMenu.filter(obj => obj.menu_code == storeCommon.path).length == 0) {
		authMenu.value = true;
		document.querySelector('.setting-page-wrap').style.position = 'relative';
	}
};

const fnAlertMessage = value => {
	alertMessage.value = value;
};
</script>

<template>
	<div class="setting-page-wrap">
		<div class="setting-menu">
			<ul>
				<li v-on:click="nowPage = 'defaultInformation'" v-bind:class="nowPage == 'defaultInformation' ? 'active' : ''">
					<IconCircle />&nbsp;기본정보
				</li>
				<li v-on:click="nowPage = 'usrmngr'" v-bind:class="nowPage == 'usrmngr' ? 'active' : ''">
					<IconCircle />&nbsp;사용자관리
				</li>
				<li v-on:click="nowPage = 'group'" v-bind:class="nowPage == 'group' ? 'active' : ''">
					<IconCircle />&nbsp;그룹접근메뉴설정
				</li>
				<li v-on:click="nowPage = 'select'" v-bind:class="nowPage == 'select' ? 'active' : ''">
					<IconCircle />&nbsp;접수자/상담자/치료사 설정
				</li>
				<li v-on:click="nowPage = 'doctor'" v-bind:class="nowPage == 'doctor' ? 'active' : ''">
					<IconCircle />&nbsp;의사관리
				</li>
				<li v-on:click="nowPage = 'department'" v-bind:class="nowPage == 'department' ? 'active' : ''">
					<IconCircle />&nbsp;부서관리
				</li>
				<li v-on:click="nowPage = 'color'" v-bind:class="nowPage == 'color' ? 'active' : ''"><IconCircle />&nbsp;색상/상태관리</li>
				<li v-on:click="nowPage = 'treatementItem'" v-bind:class="nowPage == 'treatementItem' ? 'active' : ''">
					<IconCircle />&nbsp;진료항목
				</li>
				<li v-on:click="nowPage = 'sms'" v-bind:class="nowPage == 'sms' ? 'active' : ''"><IconCircle />&nbsp;문자발송(예약)</li>
				<li v-on:click="nowPage = 'smsBoilerplate'" v-bind:class="nowPage == 'smsBoilerplate' ? 'active' : ''">
					<IconCircle />&nbsp;문자발송(상용구)
				</li>
				<li v-on:click="nowPage = 'kakao'" v-bind:class="nowPage == 'kakao' ? 'active' : ''"><IconCircle />&nbsp;카카오메시지(예약)</li>
				<li v-on:click="nowPage = 'kakaoBrand'" v-bind:class="nowPage == 'kakaoBrand' ? 'active' : ''"><IconCircle />&nbsp;카카오 브랜드톡</li>
				<li v-on:click="nowPage = 'munjin'" v-bind:class="nowPage == 'munjin' ? 'active' : ''"><IconCircle />&nbsp;문진등록</li>
			</ul>
		</div>
		<div class="setting-content">
			<SettingDefaultInformation v-if="nowPage == 'defaultInformation'" @alertMessage="fnAlertMessage" />

			<SettingDepartment v-if="nowPage == 'department'" @alertMessage="fnAlertMessage" />

			<SettingUsrmngr v-if="nowPage == 'usrmngr'" @alertMessage="fnAlertMessage" />

			<SettingGroupAuth v-if="nowPage == 'group'" @alertMessage="fnAlertMessage" />

			<SettingUsrmngrSelect v-if="nowPage == 'select'" @alertMessage="fnAlertMessage" />

			<SettingDoctor v-if="nowPage == 'doctor'" @alertMessage="fnAlertMessage" />

			<SettingColor v-if="nowPage == 'color'" @alertMessage="fnAlertMessage" />

			<SettingTreatementItem v-if="nowPage == 'treatementItem'" @alertMessage="fnAlertMessage" />

			<SettingSms v-if="nowPage == 'sms'" @alertMessage="fnAlertMessage" />

			<SettingSmsBoilerplate v-if="nowPage == 'smsBoilerplate'" @alertMessage="fnAlertMessage" />

			<SettingKakao v-if="nowPage == 'kakao'" @alertMessage="fnAlertMessage" />

			<SettingKakaoBrandForm v-if="nowPage == 'kakaoBrand'" @alertMessage="fnAlertMessage" />

			<SettingMunjin v-if="nowPage == 'munjin'" @alertMessage="fnAlertMessage" />
		</div>

		<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />

		<NoAuth v-if="authMenu" />
	</div>
</template>

<style scoped>
.setting-page-wrap {
	width: 100%;
	padding: 10px;

	display: flex;

	.setting-menu {
		flex: none;
		margin-left: 10px;
		width: 200px;
	}
	.setting-content {
		flex: 1 1 0;
		margin-bottom: 40px;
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
