import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { useCookies } from 'vue3-cookies';

const { cookies } = useCookies();

export const commonStore = defineStore('common', () => {
	//ref() == state
	//computed() == getters
	//function() == actions

	const apiServerUrl = "http://localhost:8081";
	//온닥서버 호출시 header에 포함하는 token
	const token = "eyJjb21wYW55IjoiZGFzb20iLCJhcHBuYW1lIjoiU21hcnRNQ2hhcnQifQ";
	const loginCheck = ref(Boolean((cookies.get('ondoccrm.loginCheck') ? cookies.get('ondoccrm.loginCheck') : false) === 'true'));
	const hospital = ref(cookies.get('ondoccrm.hospital'));
	const hosnum = ref(cookies.get('ondoccrm.hosnum'));
	const memberId = ref(cookies.get('ondoccrm.memberId'));
	const memberName = ref(cookies.get('ondoccrm.memberName'));
	const memberGrade = ref(cookies.get('ondoccrm.memberGrade'));
	const memberMedroom = ref(cookies.get('ondoccrm.memberMedroom'));
	const counselGubun = ref(cookies.get('ondoccrm.counselGubun') ? cookies.get('ondoccrm.counselGubun') : 'fieldkind');
	const dayCheckedMedroom = ref(cookies.get('ondoccrm.dayCheckedMedroom'));
	const calType = ref(cookies.get('ondoccrm.calType') ? cookies.get('ondoccrm.calType') : 'day');
	const refreshTime = ref(cookies.get('ondoccrm.refreshTime') ? cookies.get('ondoccrm.refreshTime') : '10');
	const refreshCidTime = ref(cookies.get('ondoccrm.refreshCidTime') ? cookies.get('ondoccrm.refreshCidTime') : '30');
	const formOperationScheduleWidth = ref(cookies.get('ondoccrm.formOperationScheduleWidth') ? cookies.get('ondoccrm.formOperationScheduleWidth') : '1008');
	const refreshCount = ref('');
	const path = ref('dashboard');
	const arrAuthMenu = ref([]);

	const flagNotice = ref(Boolean((cookies.get('ondoccrm.flagNotice') ? cookies.get('ondoccrm.flagNotice') : false) === 'true'));
	const memberDepartment = ref(cookies.get('ondoccrm.memberDepartment'));
	const arrCardGubun = ref([
		{ code: '01', name: '비씨카드' },
		{ code: '02', name: '국민카드' },
		{ code: '03', name: '하나카드(구 외환)' },
		{ code: '04', name: '삼성카드' },
		{ code: '05', name: '신한카드' },
		{ code: '09', name: '현대카드' },
		{ code: '10', name: '롯데카드' },
		{ code: '12', name: '농협카드' },
		{ code: '15', name: '하나카드' },
	]);

	function setLoginCheck(value) {
		cookies.set('ondoccrm.loginCheck', value, '3y');

		loginCheck.value = value;
	}

	function setHospital(value) {
		cookies.set('ondoccrm.hospital', value, '3y');

		hospital.value = value;
	}

	function setHosnum(value) {
		cookies.set('ondoccrm.hosnum', value, '3y');

		hosnum.value = value;
	}

	function setMemberId(value) {
		cookies.set('ondoccrm.memberId', value, '3y');

		memberId.value = value;
	}
	function setMemberName(value) {
		cookies.set('ondoccrm.memberName', value, '3y');

		memberName.value = value;
	}
	function setMemberGrade(value) {
		cookies.set('ondoccrm.memberGrade', value, '3y');

		memberGrade.value = value;
	}

	function setMemberMedroom(value) {
		cookies.set('ondoccrm.memberMedroom', value, '3y');

		memberMedroom.value = value;
	}

	function setCounselGubun(value) {
		cookies.set('ondoccrm.counselGubun', value, '3y');

		counselGubun.value = value;
	}

	function setDayCheckedMedroom(value) {
		cookies.set('ondoccrm.dayCheckedMedroom', value, '3y');

		dayCheckedMedroom.value = value;
	}

	function setCalType(value) {
		cookies.set('ondoccrm.calType', value, '3y');

		calType.value = value;
	}

	function setRefreshCount(value) {
		refreshCount.value = value;
	}

	function setRefreshTime(value) {
		cookies.set('ondoccrm.refreshTime', value, '3y');

		refreshTime.value = value;
	}

	function setRefreshCidTime(value) {
		cookies.set('ondoccrm.refreshCidTime', value, '3y');

		refreshCidTime.value = value;
	}

	function setPath(value) {
		path.value = value;
	}

	function setFlagNotice(value) {
		cookies.set('ondoccrm.flagNotice', value, '3y');

		flagNotice.value = value;
	}

	function setFlagCalendar(value) {
		cookies.set('ondoccrm.flagCalendar', value, '3y');

		flagCalendar.value = value;
	}

	function setFlagCalendarColumn(value) {
		cookies.set('ondoccrm.flagCalendarColumn', value, '3y');

		flagCalendarColumn.value = value;
	}

	function setFontSizeScale(value) {
		cookies.set('ondoccrm.fontSizeScale', value, '3y');

		fontSizeScale.value = value;
	}

	function setFlagNavMenu(value) {
		cookies.set('ondoccrm.flagNavMenu', value, '3y');

		flagNavMenu.value = value;
	}

	function setMemberDepartment(value) {
		cookies.set('ondoccrm.memberDepartment', value, '3y');

		memberDepartment.value = value;
	}

	function setArrAuthMenu(value) {
		arrAuthMenu.value = value;
	}

	function setFormOperationScheduleWidth(value) {
		cookies.set('ondoccrm.formOperationScheduleWidth', value, '3y');

		formOperationScheduleWidth.value = value;
	}

	const flagCalendar = ref(Boolean((cookies.get('ondoccrm.flagCalendar') ? cookies.get('ondoccrm.flagCalendar') : false) === 'true'));
	const flagCalendarColumn = ref(Boolean((cookies.get('ondoccrm.flagCalendarColumn') ? cookies.get('ondoccrm.flagCalendarColumn') : false) === 'true'));
	const flagNavMenu = ref(Boolean((cookies.get('ondoccrm.flagNavMenu') ? cookies.get('ondoccrm.flagNavMenu') : false) === 'true'));

	const dashboardType = ref(cookies.get('ondoccrm.dashboardType') ? cookies.get('ondoccrm.dashboardType') : 'treatementReserve'); //treatementReserve, operationSchedule
	const fontSizeScale = ref(cookies.get('ondoccrm.fontSizeScale') ? cookies.get('ondoccrm.fontSizeScale') : '1');

	return {
		loginCheck,
		hospital,
		hosnum,
		memberId,
		memberName,
		memberMedroom,
		memberGrade,
		dayCheckedMedroom,
		counselGubun,
		calType,
		flagNotice,
		path,
		memberDepartment,
		setLoginCheck,
		setHospital,
		setHosnum,
		setMemberId,
		setMemberName,
		setMemberGrade,
		setMemberMedroom,
		setCounselGubun,
		setDayCheckedMedroom,
		setCalType,
		setPath,
		setFlagNotice,
		dashboardType,
		flagCalendar,
		refreshCount,
		refreshTime,
		setFlagCalendar,
		flagCalendarColumn,
		setFlagCalendarColumn,
		fontSizeScale,
		setFontSizeScale,
		flagNavMenu,
		setFlagNavMenu,
		setMemberDepartment,
		setRefreshCount,
		setRefreshTime,
		setRefreshCidTime,
		refreshCidTime,
		setArrAuthMenu,
		arrAuthMenu,
		setFormOperationScheduleWidth,
		formOperationScheduleWidth,
		apiServerUrl,
		token,
		arrCardGubun,
	};
});
