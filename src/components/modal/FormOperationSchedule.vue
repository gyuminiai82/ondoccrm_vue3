<script setup>
import { ref, onMounted, inject } from 'vue';
import { settingStore } from '@/stores/setting';
import { commonStore } from '@/stores/common';
import { calendarStore } from '@/stores/calendar';
import { operationScheduleStore } from '@/stores/operationSchedule';
import { onlineReserveDoctalkStore } from '@/stores/onlineReserveDoctalk';
import { onlineReserveStore } from '@/stores/onlineReserve';
import { treatementPaymentStore } from '@/stores/treatementPayment';
import TableTotal from '../formTreatement/TableTotal.vue';
import TablePayment from '../formTreatement/TablePayment.vue';
import SearchTreatementItem from '../formTreatement/SearchTreatementItem.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import ModalQuestionReply from '../common/ModalQuestionReply.vue';
import FormAddress from './FormAddress.vue';
import FormUnpaidPayment from './FormUnpaidPayment.vue';
import Setcolor from './Setcolor.vue';
import Loading from '../common/Loading.vue';
import IconClose from '../icons/IconClose.vue';
import IconSearch from '../icons/IconSearch.vue';
import IconClock from '../icons/IconClock.vue';
import IconAspectRatio from '../icons/IconAspectRatio.vue';
import IconX from '@/components/icons/IconX.vue';
import dayjs from 'dayjs';
import ModalDepartmentTime from '../common/ModalDepartmentTime.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeSetting = settingStore();
const storeCommon = commonStore();
const storeCalendar = calendarStore();
const storeOperationSchedule = operationScheduleStore();
const storeOnlineReserve = onlineReserveStore();
const storeOnlineReserveDoctalk = onlineReserveDoctalkStore();
const storeTreatementPayment = treatementPaymentStore();

const action = ref('insert');
const nowTab = ref('total');

const refSearchTreatementItem = ref();

const refTablePayment = ref();
const refTableTotal = ref();
const refModalDepartmentTime = ref()
const refFormUnpaidPayment = ref()

const flagModalDepartmentTime = ref(false);
const flagSetcolor = ref(false);
const flagMunjinQuestionReply = ref(false);
const flagFormUnpaidPayment = ref(false);
const confirmMessage = ref('');

let iniFormOperationSchedule = {
	department_idx: '',
	department_number: '',
	schedule_date: '',
	schedule_time: '',
}

const formOperationSchedule = ref({
	status_idx: '',
	department_idx: '',
	department_number: '',
	name: '',
	resno: '',
	ptno: '',
	hpno: '',
	age: '',
	sex: '',
	cen: '',
	telno: '',
	zip: '',
	addr: '',
	addr2: '',
	schedule_date: '',
	schedule_time: '',
	treatement_time: '30',
	receptionist_id: '',
	counselor_id: '',
	therapist_id: '',
	doctor_id: '',
	item_arr: [],
	customer_memo: '',
	cancel_memo: '',
	birthday: '',
	birthday_year: '',
	birthday_month: '',
	birthday_day: '',
	rev_bookingkey: '',
	rev_reservationkey: '',
	reserve_type: 'normal',
	reserve_memo: '',
	visit_type: '' /*first(초진), re(재진)*/,
	sms_send_check: true /*Y, N*/,
	setcolor_idx: '0',
	sms_reserved_id: '',
	kakao_group_id: '',
	action_type: '',
});

const defaultFormOperationSchedule = {
	operation_schedule_idx: '',
	status_idx: '',
	department_idx: '',
	department_number: '',
	schedule_date: '',
	schedule_time: '',
	treatement_time: '30',
	counselor_id: '',
	doctor_id: '',
	item_arr: [],
	cancel_memo: '',
	rev_bookingkey: '',
	rev_reservationkey: '',
	reserve_type: 'normal',
	visit_type: 're' /*first(초진), re(재진)*/,
	sms_send_check: true /*Y, N*/,
	setcolor_idx: '0',
	sms_reserved_id: '',
	kakao_group_id: '',
	action_type: '',
}

//값이 안넘어오면 disable 해제하기 위해 사용
//달력 직접 선택시는 부서, 부서번호, 예약일자, 예약시간 수정 못하게 막았으나
//풀어달라고 요청하여 전부 해제
let initLabelDepartmentIdx = false;
let initLabelDepartmentNumber = false;
let initLabelScheduleDate = false;
let initLabelScheduleTime = false;

const flagSearchTreatementItem = ref(false);
const flagSearchAddress = ref(false);

const arrTreatementItemSearch = ref([]);
const itemKeyword = ref('');
const gubunSearch = ref('reserve');

const loading = ref(false);

let tempOnlineReserve = null;

const setcolor = ref({ background_color: '#fff', color: '#000', name: '미지정' });
const arrDepartmentNumber = ref([]);
const arrReserveTime = ref([]);
const disabledSmsSendCheck = ref(false)

onMounted(() => {
	// util.setEvent('mousedown', document.querySelector('.modal-form-operation-schedule'), (e) => {
	//     if(e.which == 3) {
	//         emit('modalClose', {})
	//     }
	// })
	//console.log(storeSetting.setcolor);

	//문자발송 회원ID,  문자발송 발신번호
	if(!(storeSetting.settingData[0].sms_member_id && storeSetting.settingData[0].sms_send_number)) {
		formOperationSchedule.value.sms_send_check = false;
		disabledSmsSendCheck.value = true;
	}
});

const init = obj => {
	if (obj.sms_send_check != undefined && typeof obj.sms_send_check != 'boolean')
		obj.sms_send_check = obj.sms_send_check === 'Y' ? true : false;

	//값이 안넘어오면 disable 해제하기 위해 사용
	if (obj.department_idx === '') initLabelDepartmentIdx = false;
	if (obj.department_number === '') initLabelDepartmentNumber = false;
	if (obj.department_idx === '') initLabelScheduleDate = false;
	if (obj.schedule_time === '') initLabelScheduleTime = false;

	iniFormOperationSchedule = {
		department_idx: obj.department_idx,
		department_number: obj.department_number,
		schedule_date: obj.schedule_date,
		schedule_time: obj.schedule_time,	
	}

	//if(obj.schedule_date) disableReserveDate.value = stringUtil.toDashDate(obj.schedule_date)
	//if(obj.schedule_time) disableReserveTime.value = stringUtil.toTime(obj.schedule_time)

	obj.schedule_date = stringUtil.toDashDate(obj.schedule_date);

	storeSetting.receptionistList.forEach(obj => {
		if (obj.xur_id == storeCommon.memberId) formOperationSchedule.value.receptionist_id = storeCommon.memberId;
	});

	if (obj.operation_schedule_idx) {
		action.value = 'update';
	} else {
		action.value = 'insert';
	}

	let objHpno = {};
	if (obj.hpno != undefined && obj.hpno.length == 11) {
		objHpno.hpno1 = obj.hpno.substr(0, 3);
		objHpno.hpno2 = obj.hpno.substr(3, 4);
		objHpno.hpno3 = obj.hpno.substr(7, 4);
	}

	formOperationSchedule.value = { ...formOperationSchedule.value, ...obj, ...objHpno };

	//고객지정색값 처리
	let selSetcolor = storeSetting.setcolor.find(obj => {
		return obj.setcolor_idx === formOperationSchedule.value.setcolor_idx;
	});

	if (selSetcolor) setcolor.value = selSetcolor;

	//진료항목 삽입
	if (obj.item_arr) {
		obj.item_arr.forEach(tempObj => {
			arrTreatementItemSearch.value.push(tempObj);
		});
	}

	if (formOperationSchedule.value.department_idx) fnChagneDepartmentIdx('init');

	//2025.11.17 2번 호출되어 주석처리
	//if (formOperationSchedule.value.department_idx) fnChangeReserveTime();

	//상단메뉴의 환자검색으로 선택시 실행됨
	if(formOperationSchedule.value.ptno) {
		fnTreatement(formOperationSchedule.value.ptno);
		fnUnpaid(formOperationSchedule.value.ptno);
	}
};

//선택된 부서에 따른 부서번호 선택항목 변경
const fnChagneDepartmentIdx = val => {
	//find: 발견된 하나를 리턴(값), filter: 발견된 모든걸 리턴([]배열)

	//부서정보 가져와서 number 만큼 셀렉트박스 생성하기 위해 find
	let department = storeSetting.departmentCate.find(elem => {
		return elem.idx === formOperationSchedule.value.department_idx;
	});

	arrDepartmentNumber.value = [];
	for (let i = 1; i <= department.number; i++) {
		arrDepartmentNumber.value.push(i);
	}

	if (val != 'init') formOperationSchedule.value.department_number = 1;

	fnChangeReserveTime();
};

const fnChangeDepartNumber = () => {
	formOperationSchedule.value.schedule_time = '';

	fnChangeReserveTime();
};

const fnClickDepartmentTime = () => {
	
	if(formOperationSchedule.value.department_idx == '') {
		emit('alertMessage', '부서를 선택하세요.');

		return;
	}

	let dayOfWeek = dayjs(formOperationSchedule.value.schedule_date.replaceAll('-', '')).locale('en').format('ddd');
	let timeTable = util.getTimeSchedule(storeSetting.openTime[dayOfWeek], storeSetting.closeTime[dayOfWeek]);

	flagModalDepartmentTime.value = true

	//부서정보 가져와서 number 만큼 셀렉트박스 생성하기 위해 find
	let department = storeSetting.departmentCate.find(elem => {
		return elem.idx === formOperationSchedule.value.department_idx;
	});

	storeOperationSchedule
		.getOperationScheduleLimitList({
			department_idx: formOperationSchedule.value.department_idx,
			department_number: '',
			schedule_date: formOperationSchedule.value.schedule_date.replaceAll('-', ''),
		})
		.then((data) => {
			refModalDepartmentTime.value.init({...department, ...{timeTable: timeTable}, ...{reserveTime: data}});
		})

	setTimeout(() => {
	}, 1)
}

const fnChangeDate = () => {
	formOperationSchedule.value.schedule_time = '';

	if(formOperationSchedule.value.department_idx == '' || formOperationSchedule.value.department_number == '') {

		return;
	}
	fnChangeReserveTime();
};

const fnChangeReserveTime = () => {
	let dayOfWeek = dayjs(formOperationSchedule.value.schedule_date.replaceAll('-', '')).locale('en').format('ddd');
	let timeTable = util.getTimeSchedule(storeSetting.openTime[dayOfWeek], storeSetting.closeTime[dayOfWeek]);

	//선택한 일자에 스케줄이 없는 경우 시간 선택박스 데이터 없애기
	if (timeTable.length === 0) arrReserveTime.value = timeTable;

	//예약중인 시간 가져와서 선택안되도록
	if(!initLabelScheduleTime) {	//2025.11.17 스케줄 직접 선택으로 들어올 경우 실행할 필요 없으므로 조건 추가
	//상단 환자검색으로 예약시에만 동작하도록 함
	storeOperationSchedule
		.getOperationScheduleLimitList({
			department_idx: formOperationSchedule.value.department_idx,
			department_number: formOperationSchedule.value.department_number,
			schedule_date: formOperationSchedule.value.schedule_date.replaceAll('-', ''),
		})
		.then(data => {
			let arrTempTimeCal = [
				[30, 100, 130, 200, 230, 300, 330, 400, 430, 500, 530, 600, 630, 700, 730],
				[70, 100, 170, 200, 270, 300, 370, 400, 470, 500, 570, 600, 670, 700, 770],
			];
			let tempTimeCal = [];
			let tempReserve = [];
			data.forEach(obj => {
				let minute = obj.schedule_time.substring(2, 4);
				if (minute == '00') tempTimeCal = arrTempTimeCal[0];
				else if (minute == '30') tempTimeCal = arrTempTimeCal[1];

				tempReserve.push(obj.schedule_time);
				for (let i = 1; i <= obj.treatement_time / 30 - 1; i++) {
					tempReserve.push((Number(obj.schedule_time) + Number(tempTimeCal[i - 1])).toString().padStart(4, '0'));
				}
			});

			timeTable.forEach(obj => {
				obj.disabled = tempReserve.find(elem => {
					return elem == obj.idx;
				})
					? true
					: false;
			});

			if (formOperationSchedule.value.schedule_time === '')
				formOperationSchedule.value.schedule_time = timeTable.find(elem => {
					return elem.disabled === false;
				}).idx;

			arrReserveTime.value = timeTable;
		});
	} else {
		arrReserveTime.value = timeTable;
	}
};

const initOnlineReserve = obj => {
	tempOnlineReserve = obj;
};

//환자 검색후 선택시 실행됨
const patientSelect = obj => {
	let hpno = obj.bpt_hpno.replace(/[^0-9]/g, '');
	let objHpno = {};
	if (hpno.length == 11) {
		objHpno.hpno1 = hpno.substr(0, 3);
		objHpno.hpno2 = hpno.substr(3, 4);
		objHpno.hpno3 = hpno.substr(7, 4);
	}

	let birthday = obj.bpt_birth;
	let objBirthday = {};
	if (birthday.length == 8) {
		objBirthday.birthday_year = birthday.substr(0, 4);
		objBirthday.birthday_month = birthday.substr(4, 2);
		objBirthday.birthday_day = birthday.substr(6, 2);
	}

	let tempObj = {
		ptno: obj.bpt_ptno,
		name: obj.bpt_name,
		hpno: obj.bpt_hpno,
		telno: obj.bpt_telno,
		age: obj.bpt_yage,
		sex: obj.bpt_sex,
		zip: obj.bpt_zip,
		addr: obj.bpt_addr,
		addr2: obj.bpt_addr2,
		visit_type: 're',
		customer_memo: obj.bpt_jubsumemo,
	};

	formOperationSchedule.value = { ...formOperationSchedule.value, ...tempObj, ...objHpno, ...objBirthday };

	if(formOperationSchedule.value.ptno) {
		fnTreatement(formOperationSchedule.value.ptno);
		fnUnpaid(formOperationSchedule.value.ptno);
	}
};

const newPatientSelect = obj => {
	//todo 신규환자 차트번호 생성후 구현

	formOperationSchedule.value = { ...formOperationSchedule.value, ...obj };
};

const fnModalPatientSearch = () => {
	if (formOperationSchedule.value.name.length == 0) {
		emit('alertMessage', '성명을 입력하세요.');

		return;
	}

	emit('modalPatientSearch', { searchType: 'name', searchWord: formOperationSchedule.value.name });
};

let tempMenu = null;
const fnModalFormTreatement = val => {
	tempMenu = val;
	if (
		formOperationSchedule.value.department_idx === '' ||
		formOperationSchedule.value.department_number === '' ||
		formOperationSchedule.value.schedule_date === '' ||
		formOperationSchedule.value.schedule_time === ''
	) {
		emit('alertMessage', '부서/부서번호/예약일자/예약시간을 입력하세요.');

		return;
	}

	if (formOperationSchedule.value.ptno.length == 0) {
		emit('alertMessage', '환자를 선택하셔야 메뉴에 접근하실 수 있습니다.');

		return;
	}

	if (action.value == 'insert') {
		confirmMessage.value = '스케줄 저장 후 메뉴에 접근하실 수 있습니다. <br>저장하시겠습니까?';
		return;
	}

	emit('modalFormTreatement', { ...formOperationSchedule.value, menu: val });
};

//환자 검색으로 스케줄 예약시 스케줄이 저장되지 않은 상태인데 스케줄 상단의 상담/진료/수납의 메누에 접근하기 위해서는 스케줄이 저장된 상태여야 해서
//상담/진료/수납 메뉴 접근시 스케줄 저장여부를 물은뒤 저장하고 클릭한 메뉴의 모달 창을 띄움
const fnInsertScheduleGoMenu = () => {
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-item-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formOperationSchedule.value.item_arr = arrTemp;
	if (
		formOperationSchedule.value.birthday_year &&
		formOperationSchedule.value.birthday_month &&
		formOperationSchedule.value.birthday_day
	) {
		formOperationSchedule.value.birthday =
			formOperationSchedule.value.birthday_year +
			formOperationSchedule.value.birthday_month +
			formOperationSchedule.value.birthday_day;

		let year = formOperationSchedule.value.birthday_year;
		let cen = year.substring(0, 2);
		let gender = formOperationSchedule.value.sex;
		let juminFirst = '';

		if (cen == '19' && gender == 'M') juminFirst = 1;
		else if (cen == '19' && gender == 'F') juminFirst = 2;
		else if (cen == '20' && gender == 'M') juminFirst = 3;
		else if (cen == '20' && gender == 'F') juminFirst = 4;

		if (formOperationSchedule.value.birthday) {
			formOperationSchedule.value.resno = formOperationSchedule.value.birthday.substring(2, 8) + juminFirst + '******';
			formOperationSchedule.value.cen = cen;
		}
	}

	formOperationSchedule.value.hpno =
		formOperationSchedule.value.hpno1 + '-' + formOperationSchedule.value.hpno2 + '-' + formOperationSchedule.value.hpno3;

	loading.value = true;

	storeOperationSchedule
		.insertOperationSchedule({
			...formOperationSchedule.value,
			...{ schedule_date: formOperationSchedule.value.schedule_date.replaceAll('-', '') },
		})
		.then(data => {
			formOperationSchedule.value.operation_schedule_idx = data.idx;
			formOperationSchedule.value.sms_reserved_id = data.sms_reserved_id;
			formOperationSchedule.value.kakao_group_id = data.kakao_group_id;

			emit('insertScheduleGoMenu', formOperationSchedule.value);

			init(formOperationSchedule.value);

			confirmMessage.value = '';

			formOperationSchedule.value.menu = tempMenu;

			emit('modalFormTreatement', formOperationSchedule.value);
		})
		.catch(error => {
			console.log(error);
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const nextFocus = (value, ele, num) => {
	if (value.length == num) {
		if (ele) {
			document.querySelector('.modal-form-operation-schedule #' + ele).focus();
		}
	}
};

const fnModalZipSearch = () => {
	flagSearchAddress.value = true;
};

//////////////////////////////////////////////////////////////////////////////////
const fnNewSchedule = () => {
	formOperationSchedule.value = {...formOperationSchedule.value, ...defaultFormOperationSchedule};

	init({
		...formOperationSchedule.value,
		...{ schedule_date: storeCalendar.now.format('YYYYMMDD')}
	})
};

//스케줄 저장
const fnInsertSchedule = () => {
	if (formOperationSchedule.value.department_idx === '') {
		emit('alertMessage', '부서를 선택하세요.');
		return;
	}
	if (formOperationSchedule.value.ptno === '') {
		emit('alertMessage', '환자정보를 입력하세요.');
		return;
	}

	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-item-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formOperationSchedule.value.item_arr = arrTemp;
	if (
		formOperationSchedule.value.birthday_year &&
		formOperationSchedule.value.birthday_month &&
		formOperationSchedule.value.birthday_day
	) {
		formOperationSchedule.value.birthday =
			formOperationSchedule.value.birthday_year +
			formOperationSchedule.value.birthday_month +
			formOperationSchedule.value.birthday_day;

		let year = formOperationSchedule.value.birthday_year;
		let cen = year.substring(0, 2);
		let gender = formOperationSchedule.value.sex;
		let juminFirst = '';

		if (cen == '19' && gender == 'M') juminFirst = 1;
		else if (cen == '19' && gender == 'F') juminFirst = 2;
		else if (cen == '20' && gender == 'M') juminFirst = 3;
		else if (cen == '20' && gender == 'F') juminFirst = 4;

		if (formOperationSchedule.value.birthday) {
			formOperationSchedule.value.resno = formOperationSchedule.value.birthday.substring(2, 8) + juminFirst + '******';
			formOperationSchedule.value.cen = cen;
		}
	}

	formOperationSchedule.value.hpno =
		formOperationSchedule.value.hpno1 + '-' + formOperationSchedule.value.hpno2 + '-' + formOperationSchedule.value.hpno3;

	loading.value = true;
	storeOperationSchedule
		.insertOperationSchedule({
			...formOperationSchedule.value,
			...{ schedule_date: formOperationSchedule.value.schedule_date.replaceAll('-', '') },
		})
		.then(data => {
			emit('insertSchedule', {
				...formOperationSchedule.value,
				...{ operation_schedule_idx: data.idx, sms_reserved_id: data.sms_reserved_id, kakao_group_id: data.kakao_group_id },
			});

			//온라인 예약 등록 후 완료상태(state: accept) 전송
			if (tempOnlineReserve) {
				let cell =
					formOperationSchedule.value.department_idx +
					'_' +
					formOperationSchedule.value.department_number +
					'_' +
					formOperationSchedule.value.schedule_time;
				storeOnlineReserve.putOnlineReserveIng({
					rev_confirm: 'Y',
					rev_cell: cell,
					rev_bookingkey: tempOnlineReserve.rev_bookingkey,
				});

				if(tempOnlineReserve.rev_state) {//rev_state값이 있을때만(ONDOCCRM 예약시에는 값이 없음)
					if (tempOnlineReserve.rev_state === 'BS_ACCEPTED') {
						//예약변경
						storeOnlineReserveDoctalk.postUpdateBookingInfo({
							reservationKey: tempOnlineReserve.rev_reservationkey,
							bookingKey: tempOnlineReserve.rev_bookingkey,
							datetime:
								formOperationSchedule.value.schedule_date +
								' ' +
								stringUtil.toTime(formOperationSchedule.value.schedule_time) +
								':00',
							state: '',
						});
					} else {
						//예약완료 처리
						storeOnlineReserveDoctalk.postUpdateBookingInfo({
							reservationKey: tempOnlineReserve.rev_reservationkey,
							bookingKey: tempOnlineReserve.rev_bookingkey,
							datetime: tempOnlineReserve.rev_datetime,
							state: 'accept',
						});
						//예약변경은 예약이 확정된 상태여야지만 가능함 그래서 accept로 완료 처리후 실행
						//예약변경
						if (
							tempOnlineReserve.rev_datetime !=
							formOperationSchedule.value.schedule_date +
							' ' +
							stringUtil.toTime(formOperationSchedule.value.schedule_time) +
							':00'
						) {
							//예약시간과 확정시간이 다르면 예약 수정 처리

							storeOnlineReserveDoctalk.postUpdateBookingInfo({
								reservationKey: tempOnlineReserve.rev_reservationkey,
								bookingKey: tempOnlineReserve.rev_bookingkey,
								datetime:
									formOperationSchedule.value.schedule_date +
									' ' +
									stringUtil.toTime(formOperationSchedule.value.schedule_time) +
									':00',
								state: '',
							});
						}
					}
				}

				emit('refreshOnlineReserve', {});
				tempOnlineReserve = null;
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnUpdateSchedule = () => {
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-item-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formOperationSchedule.value.item_arr = arrTemp;

	if (
		formOperationSchedule.value.birthday_year &&
		formOperationSchedule.value.birthday_month &&
		formOperationSchedule.value.birthday_day
	) {
		formOperationSchedule.value.birthday =
			formOperationSchedule.value.birthday_year +
			formOperationSchedule.value.birthday_month +
			formOperationSchedule.value.birthday_day;

		let year = formOperationSchedule.value.birthday_year;
		let cen = year.substring(0, 2);
		let gender = formOperationSchedule.value.sex;
		let juminFirst = '';

		if (cen == '19' && gender == 'M') juminFirst = 1;
		else if (cen == '19' && gender == 'F') juminFirst = 2;
		else if (cen == '20' && gender == 'M') juminFirst = 3;
		else if (cen == '20' && gender == 'F') juminFirst = 4;

		if (formOperationSchedule.value.birthday) {
			formOperationSchedule.value.resno = formOperationSchedule.value.birthday.substring(2, 8) + juminFirst + '******';
			formOperationSchedule.value.cen = cen;
		}
	}

	formOperationSchedule.value.hpno =
		formOperationSchedule.value.hpno1 + '-' + formOperationSchedule.value.hpno2 + '-' + formOperationSchedule.value.hpno3;

	loading.value = true;

	if (formOperationSchedule.value.department_idx != iniFormOperationSchedule.department_idx
		|| formOperationSchedule.value.department_number != iniFormOperationSchedule.department_number
		|| formOperationSchedule.value.schedule_date.replaceAll('-', '') != iniFormOperationSchedule.schedule_date
		|| formOperationSchedule.value.schedule_time != iniFormOperationSchedule.schedule_time) 
	{
		formOperationSchedule.value.action_type = 'move';
	}
	
	storeOperationSchedule
		.updateOperationSchedule({
			...formOperationSchedule.value,
			...{ schedule_date: formOperationSchedule.value.schedule_date.replaceAll('-', '') },
		})
		.then(data => {
			emit('updateSchedule', { ...formOperationSchedule.value, ...{ age: data.age } });
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});
};
//////////////////////////////////////////////////////////////////////////////////

const fnConfirmSchedule = () => {
	let arrTemp = [];
	let arrTempTr = document.querySelectorAll('.treatement-item-wrap table tbody tr.treatement-item');
	arrTempTr.forEach((ele, idx) => {
		arrTemp.push(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
	});

	formOperationSchedule.value.item_arr = arrTemp;
	formOperationSchedule.value.hpno =
		formOperationSchedule.value.hpno1 + '-' + formOperationSchedule.value.hpno2 + '-' + formOperationSchedule.value.hpno3;

	emit('confirmSchedule', formOperationSchedule.value);
};

const fnFormOperationScheduleSizeChange = () => {
	if(storeCommon.formOperationScheduleWidth === '1008') {
		storeCommon.setFormOperationScheduleWidth('1340');
	} else {
		storeCommon.setFormOperationScheduleWidth('1008');
	}

	console.log(storeCommon.formOperationScheduleWidth);
};

const fnFormOperationScheduleClose = () => {
	emit('modalClose', {});

	//온라인 예약 창 그냥 닫을경우 예약중 상태를 신규로 변경
	if (tempOnlineReserve) {
		storeOnlineReserve
			.putOnlineReserveIng({ rev_confirm: 'N', rev_cell: '', rev_bookingkey: tempOnlineReserve.rev_bookingkey })
			.then(data => {
				storeOnlineReserve.getOnlineReserve();
			});
	}
};

const fnTreatementItemSearch = e => {
	let ele = e.target;

	if (ele.value) {
		if (flagSearchTreatementItem.value == false) {
			flagSearchTreatementItem.value = true;

			setTimeout(() => {
				refSearchTreatementItem.value.actionSearch(ele.value);
			}, 1);
		} else {
			refSearchTreatementItem.value.actionSearch(ele.value);
		}
	} else {
		flagSearchTreatementItem.value = true;

		setTimeout(() => {
			refSearchTreatementItem.value.actionSearch(ele.value);
		}, 1);
	}
};

const fnSelectItem = obj => {
	arrTreatementItemSearch.value.push(obj);

	itemKeyword.value = '';
	flagSearchTreatementItem.value = false;
};

const fnTreatementItemRemove = idx => {
	arrTreatementItemSearch.value.splice(idx, 1);
};

const refresh = obj => {
	if (nowTab.value == 'payment') {
		refTablePayment.value.fnPayment();
	} else {
		refTableTotal.value.fnTotal();
		gubunSearch.value = '';
	}
	
	fnUnpaid(formOperationSchedule.value.ptno);
	if(formOperationSchedule.value.ptno) fnTreatement(formOperationSchedule.value.ptno)
};

const fnSelectAddress = obj => {
	formOperationSchedule.value.zip = obj.zipNo;
	formOperationSchedule.value.addr = obj.roadAddrPart1;
	formOperationSchedule.value.addr2 = '';
	document.querySelector('#addr2').focus();

	flagSearchAddress.value = false;
};

const fnSelectReserve = obj => {
	formOperationSchedule.value.reserve_memo = obj.memo;
};

const fnGubunChange = event => {
	refTableTotal.value.actionSearch(event.target.value);
};

const fnBirthMonthFocusout = () => {
	let tempValue = String(formOperationSchedule.value.birthday_month).padStart(2, 0);
	if (tempValue === '00') tempValue = '01';
	formOperationSchedule.value.birthday_month = tempValue;
	fnCalculateAge();
};

const fnBirthDayFocusout = () => {
	let tempValue = String(formOperationSchedule.value.birthday_day).padStart(2, 0);
	if (tempValue === '00') tempValue = '01';
	formOperationSchedule.value.birthday_day = tempValue;

	fnCalculateAge();
};

const fnCalculateAge = () => {
	formOperationSchedule.value.birthday =
		formOperationSchedule.value.birthday_year + formOperationSchedule.value.birthday_month + formOperationSchedule.value.birthday_day;

	if (formOperationSchedule.value.birthday.length === 8) {
		storeOperationSchedule
			.getPatientCalculateAge({ ptno: formOperationSchedule.value.ptno, birth: formOperationSchedule.value.birthday })
			.then(data => {
				formOperationSchedule.value.age = data;
			});
	}
};

const fnSelectColor = obj => {
	flagSetcolor.value = false;

	formOperationSchedule.value.setcolor_idx = obj.setcolor_idx;
	setcolor.value = { ...obj };
};

//수납완료된 진료항목
const arrPaymentDetailItem = ref([]);
const fnTreatement = (ptno) => {
	storeTreatementPayment
		.getTreatementPaymentDetailItemList({ ptno: ptno })
		.then(data => {
			arrPaymentDetailItem.value = data;
		})
		.finally(() => { });
};

//미수내역
const arrUnpaidList = ref([]);
const fnUnpaid = (ptno) => {
	storeTreatementPayment
		.getTreatementPaymentUnpaidCheckList({ ptno: ptno })
		.then(data => {
			arrUnpaidList.value = data;
		})
		.finally(() => { });
};

const fnSelDepartmentTime = (obj) => {
	flagModalDepartmentTime.value = false;
	
	formOperationSchedule.value.department_number = obj.departmentNumber;
	formOperationSchedule.value.schedule_time = obj.timeIdx;
}

const fnSelectReserveItem = (obj) => {
	arrTreatementItemSearch.value = [];
	if (typeof obj.item_arr == 'string') {
		obj.item_arr = JSON.parse(obj.item_arr);
	}

	init(obj)
}

const fnUpadPayment = (obj) => {
	flagFormUnpaidPayment.value = true;
	
	setTimeout(() => {
		refFormUnpaidPayment.value.init(obj);
	}, 1);
}

const fnUnpaidPaymentComplete = () => {
	flagFormUnpaidPayment.value = false;
	fnUnpaid(formOperationSchedule.value.ptno);
}

const fnAlertMessage = (msg) => {
	emit('alertMessage', msg);
}

const emit = defineEmits([
	'modalClose',
	'alertMessage',
	'modalPatientSearch',
	'modalFormTreatement',
	'insertScheduleGoMenu',
	'insertSchedule',
	'updateSchedule',
	'confirmSchedule',
	'refreshOnlineReserve',
]);
defineExpose({ init, patientSelect, newPatientSelect, refresh, initOnlineReserve });
</script>

<template>
	<div class="modal-form-operation-schedule">
		<div class="popup-wrap" v-bind:style="{ width: storeCommon.formOperationScheduleWidth + 'px' }">
			<div class="title-wrap">
				<h2>시술스케줄 예약 입력/수정</h2>
				<div>
					<IconAspectRatio v-on:click="fnFormOperationScheduleSizeChange" />
				</div>
				<div>
					<IconClose v-on:click="fnFormOperationScheduleClose" />
				</div>
			</div>
			<div class="content-wrap">
				<div class="btn-wrap">
					<div class="menu-wrap">
						<button class="btn-counsel" v-on:click="fnModalFormTreatement('counsel')">상 담</button>
						<button class="btn-treatement" v-on:click="fnModalFormTreatement('treatement')">진 료</button>
						<button class="btn-treatement" v-on:click="fnModalFormTreatement('payment')">수 납</button>
					</div>
					<div style="width: 400px; text-align: right;" v-if="formOperationSchedule.question_reply">
						<button class="popup" v-on:click="flagMunjinQuestionReply = true">
							문진보기
						</button>
					</div>
					<div class="control-wrap">
						<button class="btn-save new" v-on:click="fnNewSchedule"
							v-if="formOperationSchedule.schedule_date && action == 'update'">
							새스케쥴 등록
						</button>
						&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;
						<button class="btn-save active" v-on:click="fnInsertSchedule"
							v-if="formOperationSchedule.schedule_date && action == 'insert'">
							등록저장
						</button>
						<button class="btn-save active" v-on:click="fnUpdateSchedule"
							v-if="formOperationSchedule.schedule_date && action == 'update'">
							수정저장
						</button>
						<button class="btn-save active" v-on:click="fnConfirmSchedule"
							v-if="!formOperationSchedule.schedule_date">
							확 인
						</button>
						<button class="btn-modal-close" v-on:click="fnFormOperationScheduleClose">닫 기</button>
					</div>
				</div>
				<div class="form-patient">
					<div class="patient">
						<div class="block-row">
							<span class="patient-item">
								<label for="department_idx">부서</label>
								<select name="department_idx" id="department_idx"
									v-model="formOperationSchedule.department_idx" v-on:change="fnChagneDepartmentIdx"
									:disabled="initLabelDepartmentIdx">
									<option v-for="department in storeSetting.departmentCate" :value="department.idx">
										{{ department.name }}
									</option>
								</select>
							</span>
							<span class="patient-item">
								<label for="department_number">부서번호</label>
								<select name="department_number" id="department_number"
									v-model="formOperationSchedule.department_number" v-on:change="fnChangeDepartNumber"
									:disabled="initLabelDepartmentNumber"
									style="width: 100px;">
									<option v-for="number in arrDepartmentNumber" :value="number">{{ number }}</option>
								</select>
								<button v-on:click="fnClickDepartmentTime">
									<IconClock/>
								</button>
							</span>
						</div>
						<div class="block-row">
							<span class="patient-item">
								<label for="schedule_date">예약일자</label>
								<input type="date" id="schedule_date" name="schedule_date"
									v-model="formOperationSchedule.schedule_date" v-on:change="fnChangeDate"
									autocomplete="off" :disabled="initLabelScheduleDate" />
							</span>
							<span class="patient-item">
								<label for="schedule_time">예약시간</label>
								<select name="schedule_time" id="schedule_time"
									v-model="formOperationSchedule.schedule_time" :disabled="initLabelScheduleTime">
									<option v-for="time in arrReserveTime" :value="time.idx" :disabled="time.disabled">
										{{ time.time }}
									</option>
								</select>
							</span>
							<span class="patient-item">
								<label for="treatement_time">진료시간</label>
								<select name="treatement_time" id="treatement_time"
									v-model="formOperationSchedule.treatement_time">
									<option value="30">30분</option>
									<option value="60">60분</option>
									<option value="90">90분</option>
									<option value="120">120분</option>
								</select>
							</span>
						</div>
						<div class="block-row">
							<span class="patient-item">
								<label for="name">성명</label>
								<input type="text" id="name" v-model="formOperationSchedule.name" autocomplete="off"
									@keyup.enter="fnModalPatientSearch" />
								<button v-on:click="fnModalPatientSearch">
									<IconSearch />
								</button>
							</span>
							<span class="patient-item">
								<label for="ptno">차트번호</label>
								<input type="text" id="ptno" name="ptno" v-model="formOperationSchedule.ptno"
									autocomplete="off" disabled />
							</span>
							<span class="patient-item">
								<label for="birtyday">생년월일</label>
								<input type="text" id="birthday_year" maxlength="4"
									v-model="formOperationSchedule.birthday_year" autocomplete="off"
									@keyup="nextFocus(formOperationSchedule.birthday_year, 'birthday_month', 4)"
									@focusout="fnCalculateAge" />년
								<input type="text" id="birthday_month" maxlength="2"
									v-model="formOperationSchedule.birthday_month" autocomplete="off"
									@keyup="nextFocus(formOperationSchedule.birthday_month, 'birthday_day', 2)"
									@focusout="fnBirthMonthFocusout" />월
								<input type="text" id="birthday_day" maxlength="2"
									v-model="formOperationSchedule.birthday_day" autocomplete="off"
									@focusout="fnBirthDayFocusout" />일
							</span>
						</div>
						<div class="block-row">
							<span class="patient-item">
								<label for="age">나이</label>
								<input type="text" id="age" name="age" v-model="formOperationSchedule.age"
									autocomplete="off" />
							</span>
							<span class="patient-item">
								<label for="gender">성별</label>
								<label for="gender1" class="none"><input type="radio" id="gender1" name="gender"
										v-model="formOperationSchedule.sex" value="M" />
									남자</label>
								&nbsp;
								<label for="gender2" class="none"><input type="radio" id="gender2" name="gender"
										v-model="formOperationSchedule.sex" value="F" />
									여자</label>
							</span>
							<span class="patient-item">
								<label for="telno">휴대전화</label>
								<input type="text" id="hpno1" maxlength="3" v-model="formOperationSchedule.hpno1"
									autocomplete="off" @keyup="nextFocus(formOperationSchedule.hpno1, 'hpno2', 3)" />
								<input type="text" id="hpno2" maxlength="4" v-model="formOperationSchedule.hpno2"
									autocomplete="off" @keyup="nextFocus(formOperationSchedule.hpno2, 'hpno3', 4)" />
								<input type="text" id="hpno3" maxlength="4" v-model="formOperationSchedule.hpno3"
									autocomplete="off" />
							</span>
						</div>
						<div class="block-row">
							<FormAddress v-if="flagSearchAddress" @modalClose="flagSearchAddress = false"
								@selectAddress="fnSelectAddress" />
							<span class="patient-item addr">
								<label for="addr">주소</label>
								<input type="text" id="zip" v-model="formOperationSchedule.zip" autocomplete="off"
									@keyup.enter="fnModalPatientSearch" />
								<button v-on:click="fnModalZipSearch">
									<IconSearch />
								</button>
								<input type="text" id="addr" v-model="formOperationSchedule.addr" autocomplete="off" />
							</span>
						</div>
						<div class="block-row">
							<span class="patient-item addr">
								<label for="addr">상세주소</label>
								<input type="text" id="addr2" v-model="formOperationSchedule.addr2"
									autocomplete="off" />
							</span>
						</div>

						<div class="block-row">
							<span class="patient-item-4">
								<label for="receptionist">접수자</label>
								<select name="receptionist" id="receptionist"
									v-model="formOperationSchedule.receptionist_id">
									<option value="">선택안함</option>
									<option v-for="receptionist in storeSetting.receptionistList"
										v-bind:value="receptionist.xur_id">
										{{ receptionist.xur_name }}
									</option>
								</select>
							</span>
							<span class="patient-item-4">
								<label for="date">상담자</label>
								<select name="counselor" id="counselor" v-model="formOperationSchedule.counselor_id">
									<option value="" selected>선택안함</option>
									<option v-for="counselor in storeSetting.counselorList"
										v-bind:value="counselor.xur_id">
										{{ counselor.xur_name }}
									</option>
								</select>
							</span>
							<span class="patient-item-4">
								<label for="date">치료사</label>
								<select name="therapist" id="therapist" v-model="formOperationSchedule.therapist_id">
									<option value="" selected>선택안함</option>
									<option v-for="therapist in storeSetting.therapistList"
										v-bind:value="therapist.xur_id">
										{{ therapist.xur_name }}
									</option>
								</select>
							</span>
							<span class="patient-item-4">
								{{ settingStore.doctorList }}
								<label for="date">담당의</label>
								<select name="doctor" id="doctor" v-model="formOperationSchedule.doctor_id">
									<option value="" selected>선택안함</option>
									<option v-for="doctor in storeSetting.doctorList" v-bind:value="doctor.bdt_license">
										{{ doctor.bdt_docname }}
									</option>
								</select>
							</span>
						</div>

						<hr />

						<div class="block-row flex">
							<div class="patient-item block flex-block">
								<label for="visit_type1" class="none"><input type="radio" name="visit_type"
										id="visit_type1" value="first" v-model="formOperationSchedule.visit_type" />
									초진</label>
								&nbsp;
								<label for="visit_type2" class="none"><input type="radio" name="visit_type"
										id="visit_type2" value="re" v-model="formOperationSchedule.visit_type" />
									재진
								</label>
								&nbsp;
								<label for="sms_send_check" class="sms" v-bind:class="disabledSmsSendCheck ? 'disabled' : ''">
									<input type="checkbox" name="sms_send_check" :disabled="disabledSmsSendCheck"
										id="sms_send_check" v-model="formOperationSchedule.sms_send_check" />
									메시지 발송 여부 체크
								</label>
							</div>
							<div class="flex-block text-right relative" v-if="storeSetting.setColorUseYn === 'Y'">
								<span>고객지정색상</span>&nbsp;
								<span class="color"
									v-bind:style="{ backgroundColor: setcolor.background_color, color: setcolor.color }"
									v-on:click="flagSetcolor = true">{{ setcolor.name }}</span>

								<Setcolor ref="refSetcolor" v-if="flagSetcolor" @modalClose="flagSetcolor = false"
									@selectColor="fnSelectColor" />
							</div>
						</div>
					</div>
					<div class="patient-etc">
						<div class="treatement-item-search-wrap">
							<SearchTreatementItem ref="refSearchTreatementItem" v-if="flagSearchTreatementItem"
								@modalClose="flagSearchTreatementItem = false" @selectItem="fnSelectItem" />

							<div class="flex-wrap">
								<label for="treatement_item">진료항목</label>
								<input type="text" id="treatement_item" name="treatement_item" autocomplete="off"
									v-model="itemKeyword" @keyup="fnTreatementItemSearch"
									@focus="fnTreatementItemSearch" />
							</div>
						</div>

						<div class="treatement-item-wrap">
							<table>
								<colgroup>
									<col width="150px" />
									<col width="*" />
									<col width="40px" />
								</colgroup>
								<thead>
									<tr>
										<th>항목(대)</th>
										<th>항목(소)</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(item, index) in arrTreatementItemSearch" class="treatement-item">
										<td>
											{{ item.item_name }}
											<input type="hidden" name="item"
												v-bind:value="encodeURI(JSON.stringify(item))" />
										</td>
										<td>{{ item.item_detail_name }}</td>
										<td>
											<button v-on:click="fnTreatementItemRemove(index)">
												<IconX />
											</button>
										</td>
									</tr>
									<tr v-if="arrTreatementItemSearch.length == 0">
										<td colspan="3">등록된 진료항목이 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>

						<hr />

						<h3>수납완료된 진료항목</h3>
						<div class="treatement-item-payment-wrap">
							<div v-for="(item, index) in arrPaymentDetailItem" class="treatement-item-payment-complete">
								{{ item.item_name }} - {{ item.item_name_detail }}
								<span class="count">({{ item.item_count - item.item_complete_count }})</span>
							</div>
						</div>

						<hr />

						<h3>미수내역</h3>
						<div class="treatement-item-payment-wrap">
							<div v-for="(item, index) in arrUnpaidList" class="treatement-payment-unpaid" v-on:click="fnUpadPayment(item)">
								[{{ stringUtil.toDate(item.payment_date) }}]{{ stringUtil.comma(item.unpaid_price) }}
							</div>
						</div>
						<FormUnpaidPayment ref="refFormUnpaidPayment" v-if="flagFormUnpaidPayment" @alertMessage="fnAlertMessage"
											@modalClose="flagFormUnpaidPayment = false" @unpaidPaymentComplete="fnUnpaidPaymentComplete" />
					</div>
				</div>
				<div class="memo-wrap">
					<div class="block-column">
						<span class="patient-item">
							<label for="customer_memo">고객메모</label>
							<textarea name="customer_memo" id="customer_memo"
								v-model="formOperationSchedule.customer_memo"></textarea>
						</span>
					</div>
					<div class="block-column">
						<span class="patient-item">
							<label for="reserve_memo">예약메모</label>
							<textarea name="reserve_memo" id="reserve_memo"
								v-model="formOperationSchedule.reserve_memo"></textarea>
						</span>
					</div>
				</div>
				<div class="schedule-nav">
					<ul class="nav nav-tabs">
						<li class="nav-item">
							<a class="nav-link" v-bind:class="nowTab == 'total' ? 'active' : ''"
								v-on:click="nowTab = 'total'">예약/상담/진료</a>
						</li>
						<!-- <li class="nav-item">
                            <a class="nav-link" v-bind:class="nowTab == 'reserve' ? 'active' : ''" v-on:click="nowTab='reserve'">예약</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" v-bind:class="nowTab == 'counsel' ? 'active' : ''" v-on:click="nowTab='counsel'">상담</a>
                        </li>
                        <li class="nav-item">
                            <a class="nav-link" v-bind:class="nowTab == 'treatement' ? 'active' : ''" v-on:click="nowTab='treatement'">진료</a>
                        </li> -->
						<li class="nav-item">
							<a class="nav-link" v-bind:class="nowTab == 'payment' ? 'active' : ''"
								v-on:click="nowTab = 'payment'">수납</a>
						</li>
					</ul>
					<div v-if="nowTab == 'total'" class="search-condition" v-on:change="fnGubunChange($event)">
						<select name="gubun" id="gubun" v-model="gubunSearch">
							<option value="">전체</option>
							<option value="reserve">예약</option>
							<option value="counsel">상담</option>
							<option value="treatement">진료</option>
						</select>
					</div>
				</div>
				<div class="schedule-list">
					<TableTotal ref="refTableTotal" v-if="nowTab == 'total'" :ptno="formOperationSchedule.ptno"
						@selectReserveItem="fnSelectReserveItem"  @alertMessage="fnAlertMessage"/>
					<!-- <TableReserve ref="refTableReserve" v-if="nowTab == 'reserve'" :ptno="formOperationSchedule.ptno" @selectItem="fnSelectReserve" />
                    <TableCounsel ref="refTableCounsel" v-if="nowTab == 'counsel'" :ptno="formOperationSchedule.ptno" />
                    <TableTreatement ref="refTableTreatement" v-if="nowTab == 'treatement'" :ptno="formOperationSchedule.ptno" /> -->
					<TablePayment ref="refTablePayment" v-if="nowTab == 'payment'" :ptno="formOperationSchedule.ptno" />
				</div>
			</div>

			<Loading v-if="loading" />

			<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
				@modalClose="confirmMessage = ''" @exYes="fnInsertScheduleGoMenu" />

			<ModalQuestionReply 
				:question_reply="formOperationSchedule.question_reply ? decodeURIComponent(formOperationSchedule.question_reply) : ''"
				v-if="flagMunjinQuestionReply" @modalClose="flagMunjinQuestionReply = false"  />

			<ModalDepartmentTime v-if="flagModalDepartmentTime" ref="refModalDepartmentTime"
				@modalClose="flagModalDepartmentTime=false"
				@selDepartmentTime="fnSelDepartmentTime" />
		</div>
	</div>
	<div class="modal-background"></div>
</template>

<style scoped>
.modal-form-operation-schedule {
	z-index: 999999;
	position: absolute;
	display: flex;

	width: 90vw;
	height: 79vh;

	align-items: center;
	justify-content: center;

	.popup-wrap {
		position: relative;
		box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

		margin-bottom: 0;
		margin-left: 200px;

		background-color: #fff;
		border: 3px solid #317c9c;
		border-radius: 5px;

		.title-wrap {
			display: flex;
			height: 30px;

			background-color: #009fe3;
			color: #fff;

			h2 {
				display: flex;
				flex: 1 1 0;
				margin: 0 0 3px 0;

				align-items: center;
				justify-content: center;

				font-size: 16px;
			}

			div {
				display: flex;
				align-items: center;

				text-align: right;
				width: 20px;

				cursor: pointer;

				margin-right: 5px;

				&:last-child {
					margin-right: 0;
				}
			}
		}

		.content-wrap {
			padding: 5px;

			.btn-wrap {
				display: flex;

				.menu-wrap {
					flex: 1 1 0;
				}

				.control-wrap {
					flex: 1 1 0;

					text-align: right;
				}

				height: 34px;

				button {
					margin-right: 10px;
					padding: 0 20px;
				}
			}

			.form-patient {
				display: flex;

				width: 100%;
				height: 100%;

				.patient {
					flex: 1 1 0;
					min-height: 200px;

					padding: 5px 5px 5px 9px;

					border: 1px solid #ccc;
					border-radius: 5px;

					.block-row {
						position: relative;
						margin: 5px 0;
					}

					hr {
						margin: 0;
						padding: 0;
					}

					button {
						display: inline-flex;
						align-items: center;
					}
				}

				.patient-etc {
					margin-left: 5px;
					padding: 5px;

					border: 1px solid #ccc;
					border-radius: 5px;

					width: 400px;

					label {
						width: 60px;
					}

					.treatement-item-search-wrap {
						position: relative;

						height: 30px;

						.flex-wrap {
							display: flex;

							align-items: center;
							justify-content: end;

							padding-right: 15px;
						}
					}

					.treatement-item-wrap {
						margin: 5px 0 5px 0;
						overflow: auto;
						min-height: 100px;
						max-height: 100px;

						table {
							width: 100%;
							border-collapse: separate;
							border-spacing: 0;
							border-left: 1px solid #000;

							thead {
								tr {
									th {
										position: sticky;
										background-color: #efefef;
										top: 0;

										border-top: none !important;
										border-bottom: none !important;
										box-shadow: inset 0 1px 0 #000000, inset 0 -1px 0 #000000;
										padding: 1px 0;
									}
								}
							}

							tbody:nth-of-type(1) {
								tr:nth-of-type(1) {
									td {
										border-top: none !important;
									}
								}
							}

							tr {

								th,
								td {
									text-align: center;
									border-right: 1px solid #000;
									border-bottom: 1px solid #000;

									button {
										display: flex;
										margin: 0 auto;
										height: auto;

										align-items: center;
										padding: 0;
										border: 1px solid #000;

										background-color: #fff;
										cursor: pointer;
									}
								}
							}

							tr {
								height: 33px;
							}
						}
					}

					hr {margin: 10px 0 5px 0;}
					h3 {font-size: 1rem;}

					.treatement-item-payment-wrap {
						.treatement-item-payment-complete {
							display: inline-block;
							margin: 0 5px 5px 0;
							border: 1px solid #000;
							border-radius: 0.2rem;
							padding:2px 5px;
						}

						.treatement-payment-unpaid {
							display: inline-block;
							margin: 0 5px 5px 0;
							border: 1px solid #000;
							border-radius: 0.2rem;
							padding:2px 5px;
							cursor: pointer;

							&:hover {
								background-color: #efefef;
							}
						}
					}
				}
			}

			.memo-wrap {
				display: flex;

				margin: 5px 0;
				padding: 5px 0;

				border: 1px solid #ccc;
				border-radius: 5px;

				div {
					&.block-column {
						flex: 1 1 0;
						padding: 0 5px;
					}

					span {
						width: 100%;

						textarea {
							width: 100%;
							height: 100px;

							overflow-y: scroll;
						}
					}
				}
			}

			.schedule-nav {
				display: flex;

				.nav {
					flex: 1 1 0;
				}

				.search-condition {
					display: flex;
					align-items: center;
					margin-left: auto;
					margin-right: 10px;
				}
			}

			.schedule-list {
				overflow: auto;
				height: 200px;

				margin: 10px 0 0 0;
			}
		}

		span.patient-item {
			display: inline-block;
			width: 188px;
			margin-right: 2px;

			* {
				vertical-align: middle;
			}

			&.addr {
				width: 100%;
			}

			&.block {
				width: 100%;
			}

			label {
				width: 60px;

				&.none {
					width: 50px;
				}

				&.sms {
					margin-left: 20px;
					width: 200px;
				}
			}

			#birthday_year {
				width: 40px;
			}

			#birthday_month {
				width: 23px;
				margin-left: -5px;
			}

			#birthday_day {
				width: 23px;
				margin-left: -5px;
			}

			#hpno1 {
				width: 32px;
				margin-right: 4px;
			}

			#hpno2 {
				width: 40px;
				margin-right: 4px;
			}

			#hpno3 {
				width: 40px;
			}

			input[type='text'],
			input[type='date'] {
				width: 120px;
			}

			input[id='name'] {
				width: 90px;
			}

			input[id='zip'] {
				width: 60px;
			}

			input[id='addr'] {
				margin-left: 5px;
				width: 410px;
			}

			input[id='addr2'] {
				width: 500px;
			}

			select {
				width: 120px;
				height: 30px;
			}

			button {
				height: 26px;

				border: 1px solid #000;
				background-color: #fff;

				cursor: pointer;
			}

			textarea {
				resize: none;

				&:focus {
					outline: none;
				}
			}
		}

		span.patient-item-4 {
			display: inline-block;
			width: 140px;
			margin-right: 2px;

			label {
				width: 50px;

				&.none {
					width: 50px;
				}

				&.sms {
					margin-left: 20px;
					width: 200px;
				}
			}

			select {
				width: 85px;
				height: 30px;
			}
		}
	}

	input {
		height: 26px;
	}

	button {
		margin-left: 1px;

		height: 26px;

		border: 1px solid #000;
		background-color: #fff;
		border-radius: 3px;

		cursor: pointer;

		&.btn-modal-close {
			color: #fff;
			background-color: #5c5c5c;
		}
	}

	.nav-link {
		cursor: pointer;
	}

	.color {
		display: inline-block;
		padding: 1px 10px;

		width: 120px;

		vertical-align: middle;
		text-align: center;

		border: 1px solid #000;
		cursor: pointer;
	}

	.flex {
		display: flex;
		align-items: center;

		.flex-block {
			display: flex;
			flex: 1 1 0;

			align-items: center;
		}

		.text-right {
			justify-content: right;
			margin-right: 11px;
		}

		label {
			display: inline-flex;
			align-items: center;
			margin-right: 10px;

			input {
				margin-right: 5px;
			}
		}
	}

	.relative {
		position: relative;
	}

	.disabled {
		color: #ccc;
	}
}

.modal-background {
	z-index: 999998;
	position: fixed;

	width: 100vw;
	height: 100vh;

	background-color: #ccc;
	opacity: 0.5;
}
</style>
