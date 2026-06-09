<script setup>
import * as bootstrap from 'bootstrap/dist/js/bootstrap.bundle';
import { ref, onMounted, inject, watch } from 'vue';
import { useRoute } from 'vue-router';
import { calendarStore } from '@/stores/calendar';
import { calendarNavbarStore } from '@/stores/calendarNavbar';
import { settingStore } from '@/stores/setting';
import { commonStore } from '@/stores/common';
import { usrmngrStore } from '@/stores/usrmngr';
import { onlineReserveStore } from '@/stores/onlineReserve';
import { onlineReserveDoctalkStore } from '@/stores/onlineReserveDoctalk';
import { operationScheduleStore } from '@/stores/operationSchedule';
import { patientStore } from '@/stores/patient';
import { revptCidStore } from '@/stores/revptCid';
import { apiHolidayStore } from '@/stores/apiHoliday';
import GridCalendar from '@/components/calendar/GridCalendar.vue';
import ColumnCalendar from '@/components/calendar/ColumnCalendar.vue';
import Memo from '@/components/memo/Memo.vue';
import Schedule from '@/components/operationSchedule/Schedule.vue';
import ScheduleMonth from '@/components/operationSchedule/ScheduleMonth.vue';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import ModalReserveCancel from '@/components/common/ModalReserveCancel.vue';
import ModalReserveChangeRefuse from '@/components/common/ModalReserveChangeRefuse.vue';
import ModalTreatementReceipt from '@/components/common/ModalTreatementReceipt.vue';
import FormOperationSchedule from '@/components/modal/FormOperationSchedule.vue';
import FormPatient from '@/components/modal/FormPatient.vue';
import FormTreatement from '@/components/modal/FormTreatement.vue';
import PatientSearch from '@/components/modal/PatientSearch.vue';
import SelectedPatient from '@/components/operationSchedule/SelectedPatient.vue';
import LabelStatus from '@/components/operationSchedule/LabelStatus.vue';
import IconSearch from '@/components/icons/IconSearch.vue';
import CloseSetting from '@/components/popupmenu/CloseSetting.vue';
import OnlineReserve from '@/components/popupmenu/OnlineReserve.vue';
import CidCall from '@/components/popupmenu/CidCall.vue';
import NoAuth from '@/components/common/NoAuth.vue';
import CidInformation from '@/components/popupmenu/CidInformation.vue';
import dayjs from 'dayjs';

const util = inject('util');
const stringUtil = inject('stringUtil');
const route = useRoute();

const storeCalendar = calendarStore();
const storeCalendarNav = calendarNavbarStore();
const storeSetting = settingStore();
const storeOnlineReserve = onlineReserveStore();
const storeOnlineReserveDoctalk = onlineReserveDoctalkStore();
const storeRevptCid = revptCidStore();
const storeOperationSchedule = operationScheduleStore();
const storePatient = patientStore();
const storeUsrmngr = usrmngrStore();
const storeHoliday = apiHolidayStore();

const strCalendarDisplay = ref('');

const storeCommon = commonStore();

const refGridCalendar = ref();
const refColumnCalendar = ref();
const refSchedule = ref();
const refScheduleMonth = ref();
const refOnlineReserve = ref();
const refFormOperationSchedule = ref();
const refPatientSearch = ref();
const refFormPatient = ref();
const refPatientSearchTop = ref();
const refFormPatientTop = ref();
const refFormTreatement = ref();
const refMemo = ref();
const refModalReserveCancel = ref();
const refModalTreatementReceipt = ref();

const flagFormOperationSchedule = ref(false);
const flagPatientSearch = ref(false);
const flagFormPatient = ref(false);
const flagPatientSearchTop = ref(false);
const flagFormPatientTop = ref(false);
const flagFormTreatement = ref(false);
const flagReserveCancel = ref({});
const flagReserveChangeRefuse = ref(false);
const flagTreatementReceipt = ref(false);
const popCloseSetting = ref(false);
const refCloseSetting = ref();

const patientSearch = ref({
	searchType: 'name',
	searchWord: '',
});

const selectedPatient = ref({});

let tempSelectedPatient = {};
let tempOnlineReserve = {};

const loading = ref(false);
const alertMessage = ref('');
const confirmMessage = ref('');

const authMenu = ref(false);

onMounted(() => {
	storeCommon.setPath(route.path.split('/')[1]);

	storeOnlineReserve.getOnlineReserve();

	//storeRevptCid.getList(storeCommon.refreshCidTime);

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
		document.querySelector('.operation-schedule-wrap').style.position = 'relative';
	}
};

//refreshCount watch
watch(
	() => storeCommon.refreshCount,
	count => {
		if (count == '0') {
			//console.log(storeCommon.refreshCount)
			//메모 refresh
			refMemo.value.fnMemoRefreshList();
			

			if(storeCommon.calType == 'day') {
				//휴진시간 refresh
				refSchedule.value.fnOperationScheduleClosedRefresh();
				//스케줄 refresh
				refSchedule.value.fnOperationScheduleRefresh();
			} else if(storeCommon.calType == 'month') {
				//스케줄 refresh
				refScheduleMonth.value.fnOperationScheduleRefresh();
			}
			
			//예약 refresh
			storeOnlineReserve.getOnlineReserve();

			//storeRevptCid.getList(30);
		}
	}
);

const fnRefreshOnlineReserve = () => {
	storeOnlineReserve.getOnlineReserve();
};

const setLoading = val => {
	loading.value = val;
};

const fnAlertMessage = value => {
	alertMessage.value = value;9
};

const fnConfirmMessage = value => {
	confirmMessage.value = value;
};

const btnFlagCalendar = () => {
	storeCommon.setFlagCalendar(Boolean(storeCommon.flagCalendar) ? false : true);
};

const fnCalendarInit = () => {
	//달력 날짜 선택으로 인한 이벤트 발생
	refGridCalendar.value.init();
	if (storeCommon.flagCalendarColumn) refColumnCalendar.value.init();

	if(storeCommon.calType == 'day') {
		refSchedule.value.init();
		refMemo.value.fnMemoRefreshList();

		//대전화재로 api 작동안해서 일단 주석 
		// //fnHolidayDisplay()
	} else if(storeCommon.calType == 'month') {
		refScheduleMonth.value.departmentInit();
	}
};

const strHoliday = ref('')

const fnHolidayDisplay = () => {
	if(storeHoliday.arrHoliday == null) {
		setTimeout(fnHolidayDisplay, 50)
	} else {
		strHoliday.value = ""
		try {
			storeHoliday.arrHoliday.item.forEach((obj) => {
				if(String(obj.locdate) === storeCalendar.now.format('YYYYMMDD')) {
					strHoliday.value = obj.dateName
					throw new Error("stop loop");
				}
			})
		} catch (error) {
			console.log(error)
		}
	}
}

const fnCalendarOnlyInit = () => {
	//달력 컨트롤 조작으로 인한 이벤트 발생
	refGridCalendar.value.init();
	if (storeCommon.flagCalendarColumn) refColumnCalendar.value.init();

	//refSchedule.value.init()
};

const fnModalPatientSearch = obj => {
	flagPatientSearch.value = true;

	setTimeout(() => {
		refPatientSearch.value.init(obj);
	}, 1);
};

const fnModalFormTreatement = obj => {
	flagFormTreatement.value = true;

	setTimeout(() => {
		refFormTreatement.value.init(obj);
	}, 1);
};

const fnPatientSelect = obj => {
	console.log('fnPatientSelect', obj);
	refFormOperationSchedule.value.patientSelect(obj);
};

const fnNewPatientSelect = obj => {
	refFormOperationSchedule.value.newPatientSelect(obj);

	flagFormPatient.value = false;
};

const fnNewPatientInsert = obj => {
	flagFormPatient.value = true;

	setTimeout(() => {
		refFormPatient.value.init(obj);
	}, 1);
};

const fnNewPatientInsertOnlineReserve = obj => {
	flagFormPatient.value = true;

	setTimeout(() => {
		refFormPatient.value.initOnlineReserve(obj);
	}, 1);
};

//환자검색 상단
const fnPatientSearch = () => {
	flagPatientSearchTop.value = true;

	setTimeout(() => {
		refPatientSearchTop.value.init(patientSearch.value);
	}, 1);
};

const fnPatientSelectTop = obj => {
	let formOperationSchedule = {
		status_idx: '',
		department_idx: '',
		department_number: '',
		name: '',
		ptno: '',
		hpno: '',
		age: '',
		sex: '',
		telno: '',
		zip: '',
		addr: '',
		addr2: '',
		schedule_date: '',
		schedule_time: '',
		treatement_time: '30',
		receptionist_id: '',
		counselor_id: '',
		doctor_id: '',
		item_arr: [],
		visit_type: '' /*first(초진), re(재진)*/,
		sms: '' /*Y, N*/,
	};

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

	tempSelectedPatient = {
		...formOperationSchedule,
		...tempObj,
		...objHpno,
		...objBirthday,
		...{ schedule_date: storeCalendar.now.format('YYYYMMDD') },
	};

	flagFormOperationSchedule.value = true;

	patientSearch.value.searchWord = '';

	setTimeout(() => {
		refFormOperationSchedule.value.init(tempSelectedPatient);
	}, 1);
};

const fnInsertSchedule = obj => {
	selectedPatient.value = {};

	if (storeCommon.calType === 'day' && refSchedule.value) {
		refSchedule.value.fnInsertSchedule(obj);
	} else if (storeCommon.calType === 'month' && refScheduleMonth.value) {
		refScheduleMonth.value.fnOperationScheduleRefresh();
	}
	flagFormOperationSchedule.value = false;

	if (obj.reserve_type != 'normal') {
		//예약 refresh, 네이버/카카오/당근예약
		storeOnlineReserve.getOnlineReserve();
	}
};

const fnInsertScheduleGoMenu = obj => {
	selectedPatient.value = {};

	if (storeCommon.calType === 'day' && refSchedule.value) {
		refSchedule.value.fnInsertSchedule(obj);
	} else if (storeCommon.calType === 'month' && refScheduleMonth.value) {
		refScheduleMonth.value.fnOperationScheduleRefresh();
	}
};

const fnUpdateSchedule = obj => {
	selectedPatient.value = {};

	if (storeCommon.calType === 'day') {
		refSchedule.value.fnUpdateSchedule(obj);
	} else {
		fnScheduleUpdate({ rev_date: obj.schedule_date.replaceAll('-', '') });
	}
	flagFormOperationSchedule.value = false;
};

const fnConfirmSchedule = obj => {
	selectedPatient.value = obj;

	flagFormOperationSchedule.value = false;
};

const fnSelectedPatient = obj => {
	selectedPatient.value = obj;
};

const fnNewPatientInsertTop = obj => {
	flagFormPatientTop.value = true;

	setTimeout(() => {
		refFormPatientTop.value.init(obj);
	}, 1);
};

const fnNewPatientSelectTop = obj => {
	flagFormOperationSchedule.value = true;

	setTimeout(() => {
		refFormOperationSchedule.value.init({
			...obj,
			...{ department_idx: '', department_number: '', schedule_date: storeCalendar.now.format('YYYYMMDD'), schedule_time: '' },
		});
	}, 1);

	flagFormPatientTop.value = false;
};

const fnInitSelectedPatientAndFormOpen = obj => {
	selectedPatient.value = {};
	//창 안띄우고 바로 저장해서 주석처리
	// flagFormOperationSchedule.value = true

	// setTimeout(() => {
	//     refFormOperationSchedule.value.init(obj)
	// }, 1)
};

//refSchedule
const fnCellDbClick = obj => {
	let item = document.querySelector('.cell_' + obj.department_idx + '_' + obj.department_number + '_' + obj.reserve_time + ' .item');

	if (item) {
		obj = JSON.parse(decodeURI(item.querySelector('input[name=item]').value));
	}

	flagFormOperationSchedule.value = true;

	setTimeout(() => {
		refFormOperationSchedule.value.init(obj);
	}, 1);
};

const fnFormOperationScheduleModalClose = () => {
	flagFormOperationSchedule.value = false;
	if (document.querySelector('.item-move')) document.querySelector('.item-move').style.opacity = 1;
};

const fnRefresh = obj => {
	refFormOperationSchedule.value.refresh(obj);
};

//상단 부서 체크시
const fnDepartmentCheck = e => {
	let ele = e.target;

	let tempArr = JSON.parse(storeCommon.memberDepartment);
	if (ele.checked) {
		tempArr.push(ele.value);
	} else {
		tempArr = util.arrRemove(tempArr, ele.value);
	}

	storeCommon.setMemberDepartment(JSON.stringify(tempArr));

	if(storeCommon.calType === 'day') refSchedule.value.init();
	else if(storeCommon.calType === 'month') refScheduleMonth.value.departmentInit();
};

const fnMemoDeleteComplete = () => {
	refMemo.value.fnMemoDeleteComplete();

	confirmMessage.value = '';
};

const fnScheduleUpdate = obj => {
	storeCalendar.now = storeCalendarNav.now = dayjs(obj.rev_date).locale('ko');
	storeCalendarNav.setCalendarInfo();
	fnCalendarInit();
};

const fnOnlineReserve = obj => {
	let department_idx = obj.rev_reservationkey.replace('crm_', '');
	let department = storeSetting.departmentCate.find(e => {
		return e.idx === department_idx;
	});

	storeCalendar.now = storeCalendarNav.now = dayjs(obj.rev_date).locale('ko');
	storeCalendarNav.setCalendarInfo();
	fnCalendarInit();

	//스케줄 정보(storeOperationSchedule.operationSchedulePatientList) 가져올때 까지 지연하여 실행
	fnOnlineReserveDelay(obj, department);
};

const fnOnlineReserveDelay = (obj, department) => {
	if (storeOperationSchedule.operationSchedulePatientList == null) {
		setTimeout(() => {
			fnOnlineReserveDelay(obj, department);
		}, 100);
	} else {
		//상단의 부서선택이 활성화되지 않아 화면에서 해당 셀을 찾지 못하는 경우
		if (!storeCommon.memberDepartment.includes(department.idx)) {
			alertMessage.value = '예약 부서가 활성화되지 않았습니다. <br> 상단의 부서정보 활성화 후 예약을 진행하세요.';
			if (obj.rev_bookingkey) {
				storeOnlineReserve
					.putOnlineReserveIng({ rev_confirm: 'N', rev_cell: '', rev_bookingkey: obj.rev_bookingkey })
					.then(data => {
						storeOnlineReserve.getOnlineReserve();
					});
			}

			return;
		}

		let reserveDepartNumberIdx = 0;

		try {
			for (let i = 1; i <= department.number; i++) {
				let cell = document.querySelector('.cell_' + department.idx + '_' + i + '_' + obj.rev_time);

				if (!cell.querySelector('.item')) {
					reserveDepartNumberIdx = i;

					break;
				}
			}
		} catch (error) {
			tempOnlineReserve = obj;
			flagReserveChangeRefuse.value = true;

			return;
		}

		//온라인 예약시 예약이 다 찬 경우
		if (reserveDepartNumberIdx == 0) {
			tempOnlineReserve = obj;
			flagReserveChangeRefuse.value = true;

			return;
		}

		if (obj.rev_ptno) {
			storePatient.getPatient({ ptno: obj.rev_ptno }).then(data => {
				let birthday = data.bpt_birth;
				let objBirthday = {};
				if (birthday.length == 8) {
					objBirthday.birthday_year = birthday.substr(0, 4);
					objBirthday.birthday_month = birthday.substr(4, 2);
					objBirthday.birthday_day = birthday.substr(6, 2);
				}

				//예약화면 띄우기
				fnCellDbClick({
					...{
						department_idx: department.idx,
						department_number: reserveDepartNumberIdx,
						schedule_date: obj.rev_date.replaceAll('-', ''),
						schedule_time: obj.rev_time,
						reserve_memo: obj.rev_userrequest,
						name: obj.rev_visitorname ? obj.rev_visitorname : obj.rev_name,
						hpno: obj.rev_visitorphone ? obj.rev_visitorphone : obj.rev_phone,
						ptno: obj.rev_ptno,
						sex: data.bpt_sex,
						age: data.bpt_yage,
						zip: data.bpt_zip,
						addr: data.bpt_addr,
						addr2: data.bpt_addr2,
						birthday: data.bpt_birth,
						reserve_type: obj.rev_platformtype,
						rev_bookingkey: obj.rev_bookingkey,
						rev_reservationkey: obj.rev_reservationkey,
						visit_type: 're',
						sms_send_check: false,
					}, ...objBirthday
				});

				setTimeout(() => {
					refFormOperationSchedule.value.initOnlineReserve(obj);
				}, 10);
			});
		} else {
			//예약화면 띄우기
			fnCellDbClick({
				department_idx: department.idx,
				department_number: reserveDepartNumberIdx,
				schedule_date: obj.rev_date.replaceAll('-', ''),
				schedule_time: obj.rev_time,
				reserve_memo: obj.rev_userrequest,
				ptno: obj.rev_ptno,
				reserve_type: obj.rev_platformtype,
				rev_bookingkey: obj.rev_bookingkey,
				rev_reservationkey: obj.rev_reservationkey,
			});

			fnNewPatientInsertOnlineReserve({
				name: obj.rev_visitorname ? obj.rev_visitorname : obj.rev_name,
				phone: obj.rev_visitorphone ? obj.rev_visitorphone : obj.rev_phone,
				reserve_type: obj.rev_platformtype,
			});

			setTimeout(() => {
				refFormOperationSchedule.value.initOnlineReserve(obj);
			}, 10);
		}
	}
};

const fnOnlineReserveCancel = obj => {
	storeCalendar.now = storeCalendarNav.now = dayjs(obj.rev_date).locale('ko');
	storeCalendarNav.setCalendarInfo();
	fnCalendarInit();

	fnConfirmReserveCancel({ ...obj, ...{ reserve_type: 'online' } });

	setTimeout(() => {
		if (obj.rev_cancelleddesc) refModalReserveCancel.value.setCancelMemo(obj.rev_cancelleddesc);
	}, 1);
};

const fnConfirmReserveCancel = obj => {
	flagReserveCancel.value = obj;
};

const fnCloseReserveCancel = () => {
	let obj = flagReserveCancel.value;

	if (obj.rev_bookingkey) {
		storeOnlineReserve.putOnlineReserveIng({ rev_confirm: 'N', rev_cell: '', rev_bookingkey: obj.rev_bookingkey }).then(data => {
			storeOnlineReserve.getOnlineReserve();
		});
	}

	flagReserveCancel.value = {};

	//카운트 재시작
	fnRefreshTimeStart();
};

const fnExecReserveCancel = obj => {
	//예약 취소라고 되어 있으나 예약삭제임
	let tempCell = null;

	if (flagReserveCancel.value.reserve_type == 'normal') {
		tempCell = document.querySelector(
			'.cell_' +
			flagReserveCancel.value.department_idx +
			'_' +
			flagReserveCancel.value.department_number +
			'_' +
			flagReserveCancel.value.schedule_time
		);
	} else {
		if (flagReserveCancel.value.hasOwnProperty('rev_cell')) {
			tempCell = document.querySelector('.cell_' + flagReserveCancel.value.rev_cell);
		} else {
			tempCell = document.querySelector(
				'.cell_' +
				flagReserveCancel.value.department_idx +
				'_' +
				flagReserveCancel.value.department_number +
				'_' +
				flagReserveCancel.value.schedule_time
			);
		}
	}

	if (tempCell == null) {
		alertMessage.value = '예약 내역이 존재하지 않습니다.';

		storeOnlineReserve
			.putOnlineReserveIng({ rev_confirm: 'Y', rev_cell: '', rev_bookingkey: flagReserveCancel.value.rev_bookingkey })
			.then(data => {
				storeOnlineReserve.getOnlineReserve();
			})

		flagReserveCancel.value = {};
		return;
	}

	let tempObj = JSON.parse(decodeURI(tempCell.querySelector('input[name=item]').value));

	console.log(tempObj, obj);

	storeOperationSchedule
		.deleteOperationSchedule({ ...tempObj, ...obj })
		.then(data => {
			if (data.status == '200') {
				tempCell.querySelector('.item').remove();

				if (flagReserveCancel.value.hasOwnProperty('department_idx')) {
					//온라인에서 취소한건 온라인으로 다시 보내줄 필요 없음 이미 취소한 상태임
					if (flagReserveCancel.value.reserve_type != 'normal') {
						storeOnlineReserve.putOnlineReserveIng({
							rev_confirm: 'Y',
							rev_cell: '',
							rev_bookingkey: flagReserveCancel.value.rev_bookingkey,
						});
						//온라인 예약 취소
						storeOnlineReserveDoctalk.postUpdateBookingInfo({
							reservationKey: flagReserveCancel.value.rev_reservationkey,
							bookingKey: flagReserveCancel.value.rev_bookingkey,
							datetime:
								stringUtil.toDashDate(flagReserveCancel.value.schedule_date) +
								' ' +
								stringUtil.toTime(flagReserveCancel.value.schedule_time) +
								':00',
							state: 'cancel',
						});
					}
				}

				flagReserveCancel.value = {};
			} else {
				console.log(error);
				fnAlertMessage('처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			console.log(error);
			fnAlertMessage('처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			//카운트 재시작
			fnRefreshTimeStart();
		 });
};

const fnReservModelClose = () => {
	flagReserveChangeRefuse.value = false;

	if (tempOnlineReserve.rev_bookingkey) {
		storeOnlineReserve
			.putOnlineReserveIng({ rev_confirm: 'N', rev_cell: '', rev_bookingkey: tempOnlineReserve.rev_bookingkey })
			.then(data => {
				fnRefreshOnlineReserve();
			});
	}
};

const fnReserveRefuse = () => {
	storeOnlineReserve.putOnlineReserveRefuse({
		rev_confirm: 'Y',
		rev_state: 'BS_CANCELLED',
		rev_cancelleddesc: '병원 거절',
		rev_bookingkey: tempOnlineReserve.rev_bookingkey,
	});
	if (tempOnlineReserve.rev_state === 'BS_ACCEPTED') {
		//예약이 취소되었습니다. 푸시 메시지 발송됨
		storeOnlineReserveDoctalk.postUpdateBookingInfo({
			reservationKey: tempOnlineReserve.rev_reservationkey,
			bookingKey: tempOnlineReserve.rev_bookingkey,
			datetime: tempOnlineReserve.rev_datetime,
			state: 'cancel',
		});
	} else {
		//예약이 확정되지 않았습니다. 푸시 메시지 발송됨
		storeOnlineReserveDoctalk.postUpdateBookingInfo({
			reservationKey: tempOnlineReserve.rev_reservationkey,
			bookingKey: tempOnlineReserve.rev_bookingkey,
			datetime: tempOnlineReserve.rev_datetime,
			state: 'refuse',
		});
	}

	flagReserveChangeRefuse.value = false;
	fnAlertMessage('예약거절이 완료되었습니다.');

	fnRefreshOnlineReserve();
};

const fnReserveChange = () => {
	let department_idx = tempOnlineReserve.rev_reservationkey.replace('crm_', '');

	if (tempOnlineReserve.rev_ptno) {
		storePatient.getPatient({ ptno: tempOnlineReserve.rev_ptno }).then(data => {
			let birthday = data.bpt_birth;
			let objBirthday = {};
			if (birthday.length == 8) {
				objBirthday.birthday_year = birthday.substr(0, 4);
				objBirthday.birthday_month = birthday.substr(4, 2);
				objBirthday.birthday_day = birthday.substr(6, 2);
			}

			//예약화면 띄우기
			fnCellDbClick({
				...{
					department_idx: department_idx,
					department_number: 1,
					schedule_date: tempOnlineReserve.rev_date,
					schedule_time: '',
					reserve_memo: tempOnlineReserve.rev_userrequest,
					name: tempOnlineReserve.rev_visitorname ? tempOnlineReserve.rev_visitorname : tempOnlineReserve.rev_name,
					hpno: tempOnlineReserve.rev_visitorphone ? tempOnlineReserve.rev_visitorphone : tempOnlineReserve.rev_phone,
					ptno: tempOnlineReserve.rev_ptno,
					sex: data.bpt_sex,
					age: data.bpt_yage,
					zip: data.bpt_zip,
					addr: data.bpt_addr,
					addr2: data.bpt_addr2,
					birthday: data.bpt_birth,
					reserve_type: tempOnlineReserve.rev_platformtype,
					rev_bookingkey: tempOnlineReserve.rev_bookingkey,
					rev_reservationkey: tempOnlineReserve.rev_reservationkey,
					visit_type: 're',
				}, ...objBirthday
			});

			setTimeout(() => {
				refFormOperationSchedule.value.initOnlineReserve(tempOnlineReserve);
			}, 10);
		});
	} else {
		//예약화면 띄우기
		fnCellDbClick({
			department_idx: department.idx,
			department_number: 1,
			schedule_date: tempOnlineReserve.rev_date,
			schedule_time: '',
			reserve_memo: tempOnlineReserve.rev_userrequest,
			ptno: tempOnlineReserve.rev_ptno,
			reserve_type: tempOnlineReserve.rev_platformtype,
			rev_bookingkey: tempOnlineReserve.rev_bookingkey,
			rev_reservationkey: tempOnlineReserve.rev_reservationkey,
		});

		fnNewPatientInsertOnlineReserve({
			name: tempOnlineReserve.rev_visitorname ? tempOnlineReserve.rev_visitorname : tempOnlineReserve.rev_name,
			phone: tempOnlineReserve.rev_visitorphone ? tempOnlineReserve.rev_visitorphone : tempOnlineReserve.rev_phone,
			reserve_type: tempOnlineReserve.rev_platformtype,
		});

		setTimeout(() => {
			refFormOperationSchedule.value.initOnlineReserve(tempOnlineReserve);
		}, 10);
	}

	flagReserveChangeRefuse.value = false;

	fnRefreshOnlineReserve();
};

const fnTreatementReceipt = (obj) => {
	flagTreatementReceipt.value = true;
	setTimeout(() => {
		refModalTreatementReceipt.value.init(obj)
	}, 1)
}

const fnPopCloseSetting = (obj) => {
	popCloseSetting.value = obj.action;
	if(obj.action === true) {
		setTimeout(() => {
			refCloseSetting.value.setPosition({ x: obj.position.x, y: obj.position.y });
		}, 1);
	}
}

const {fnRefreshTimePause, fnRefreshTimeStart} = inject('method');
</script>

<template>
	<div class="operation-schedule-wrap">
		<div v-if="true" class="sidebar" v-bind:class="storeCommon.flagCalendar ? 'open' : ''">
			<!-- <div class="btn-wrap" v-on:click="btnFlagCalendar">
            <IconArrowLeft v-if="storeCommon.flagCalendar" />
            <IconArrowRight v-if="!storeCommon.flagCalendar" />
        </div> -->

			<GridCalendar ref="refGridCalendar" @calendarInit="fnCalendarInit" @calendarOnlyInit="fnCalendarOnlyInit" />

			<Memo ref="refMemo" @alertMessage="fnAlertMessage" @confirmMessage="fnConfirmMessage" />
		</div>
		<div class="content-wrap" v-if="storeCommon.calType === 'day'">
			<ColumnCalendar v-if="storeCommon.flagCalendarColumn" ref="refColumnCalendar" @calendarInit="fnCalendarInit"
				@calendarOnlyInit="fnCalendarOnlyInit" />

			<div class="content">
				<div class="content-top">
					<div class="patient-search">
						<label for="searchType"> 환자검색 </label>
						<select id="searchType" v-model="patientSearch.searchType">
							<option value="name">성명</option>
							<option value="ptno">차트번호</option>
						</select>
						<input type="text" v-model="patientSearch.searchWord" autocomplete="off"
							@keyup.enter="fnPatientSearch" />
						<button v-on:click="fnPatientSearch">
							<IconSearch />
						</button>
						<span class="selectedPatient">
							<SelectedPatient :patient="selectedPatient" />
						</span>
					</div>
					<div class="calendar-display">
						{{ storeCalendar.now.format('YYYY.MM.DD') + ' ' + storeCalendar.now.format('ddd') + '요일' }} 
						<span v-if="strHoliday" style="color: red;">({{ strHoliday }})</span>
					</div>
					<div class="status-display">
						<div>
							<span class="department-wrap">
								<span v-for="department in storeSetting.departmentCate">
									<input type="checkbox" v-bind:id="'d_' + department.idx"
										v-bind:checked="storeCommon.memberDepartment.includes(department.idx)"
										v-bind:value="department.idx" v-on:click="fnDepartmentCheck" />
									<label v-bind:for="'d_' + department.idx">{{ department.name }}</label>
								</span>
							</span>
							<LabelStatus v-for="status in storeSetting.scheduleStatus" :status="status" />
						</div>
					</div>
				</div>

				<Schedule ref="refSchedule" @alertMessage="fnAlertMessage" @cellDbClick="fnCellDbClick"
					@initSelectedPatientAndFormOpen="fnInitSelectedPatientAndFormOpen"
					@selectedPatient="fnSelectedPatient" @confirmReserveCancel="fnConfirmReserveCancel"
					@scheduleUpdate="fnScheduleUpdate"
					@treatementReceipt="fnTreatementReceipt"
					@popCloseSetting="fnPopCloseSetting" />
			</div>
		</div>


		<div class="content-wrap" v-if="storeCommon.calType === 'month'">
			<ColumnCalendar v-if="storeCommon.flagCalendarColumn" ref="refColumnCalendar" @calendarInit="fnCalendarInit"
				@calendarOnlyInit="fnCalendarOnlyInit" />

			<div class="content">
				<div class="content-top">
					<div class="patient-search">
						<label for="searchType"> 환자검색 </label>
						<select id="searchType" v-model="patientSearch.searchType">
							<option value="name">성명</option>
							<option value="ptno">차트번호</option>
						</select>
						<input type="text" v-model="patientSearch.searchWord" autocomplete="off"
							@keyup.enter="fnPatientSearch" />
						<button v-on:click="fnPatientSearch">
							<IconSearch />
						</button>
						<span class="selectedPatient">
							<SelectedPatient :patient="selectedPatient" />
						</span>
					</div>
					<div class="calendar-display">
						{{ storeCalendar.now.format('YYYY.MM') }} 
					</div>
					<div class="status-display">
						<div>
							<span class="department-wrap">
								<span v-for="department in storeSetting.departmentCate">
									<input type="checkbox" v-bind:id="'d_' + department.idx"
										v-bind:checked="storeCommon.memberDepartment.includes(department.idx)"
										v-bind:value="department.idx" v-on:click="fnDepartmentCheck" />
									<label v-bind:for="'d_' + department.idx">{{ department.name }}</label>
								</span>
							</span>
							<LabelStatus v-for="status in storeSetting.scheduleStatus" :status="status" />
						</div>
					</div>
				</div>

				<ScheduleMonth ref="refScheduleMonth" @alertMessage="fnAlertMessage" @cellDbClick="fnCellDbClick"
					@initSelectedPatientAndFormOpen="fnInitSelectedPatientAndFormOpen"
					@selectedPatient="fnSelectedPatient" @confirmReserveCancel="fnConfirmReserveCancel"
					@scheduleUpdate="fnScheduleUpdate"
					@treatementReceipt="fnTreatementReceipt"
					@popCloseSetting="fnPopCloseSetting" />
			</div>
		</div>

		<OnlineReserve ref="refOnlineReserve"
			v-if="storeSetting.onlineReserveYn === 'Y' && storeOnlineReserve.onlineReserveData.length"
			@onlineReserve="fnOnlineReserve" @onlineReserveCancel="fnOnlineReserveCancel" />

		<!-- <CidCall v-if="false" /> -->

		<FormOperationSchedule ref="refFormOperationSchedule" v-if="flagFormOperationSchedule"
			@modalClose="fnFormOperationScheduleModalClose" @alertMessage="fnAlertMessage"
			@modalPatientSearch="fnModalPatientSearch" @modalFormTreatement="fnModalFormTreatement"
			@insertSchedule="fnInsertSchedule" @insertScheduleGoMenu="fnInsertScheduleGoMenu"
			@updateSchedule="fnUpdateSchedule" @confirmSchedule="fnConfirmSchedule"
			@refreshOnlineReserve="fnRefreshOnlineReserve" />

		<!-- 시술스케줄 화면에서 띄우는 환자검색 -->
		<PatientSearch ref="refPatientSearch" v-if="flagPatientSearch" @modalClose="flagPatientSearch = false"
			@alertMessage="fnAlertMessage" @patientSelect="fnPatientSelect" @newPatientInsert="fnNewPatientInsert" />

		<FormPatient ref="refFormPatient" v-if="flagFormPatient" @modalClose="flagFormPatient = false"
			@alertMessage="fnAlertMessage" @newPatientSelect="fnNewPatientSelect" />

		<FormTreatement ref="refFormTreatement" v-if="flagFormTreatement" @refresh="fnRefresh"
			@modalClose="flagFormTreatement = false" @alertMessage="fnAlertMessage" />

		<!-- 상단메뉴에서 띄우는 환자검색 -->
		<PatientSearch ref="refPatientSearchTop" v-if="flagPatientSearchTop" @modalClose="flagPatientSearchTop = false"
			@alertMessage="fnAlertMessage" @patientSelect="fnPatientSelectTop"
			@newPatientInsert="fnNewPatientInsertTop" />

		<FormPatient ref="refFormPatientTop" v-if="flagFormPatientTop" @modalClose="flagFormPatientTop = false"
			@alertMessage="fnAlertMessage" @newPatientSelect="fnNewPatientSelectTop" />

		<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />

		<ModalConfirm v-if="confirmMessage" dynamicId="modalConfirm" :msg="confirmMessage"
			@modalClose="confirmMessage = ''" @exYes="fnMemoDeleteComplete" />

		<ModalReserveCancel ref="refModalReserveCancel" v-if="Object.keys(flagReserveCancel).length"
			@modalClose="fnCloseReserveCancel" @exYes="fnExecReserveCancel" />

		<ModalReserveChangeRefuse v-if="flagReserveChangeRefuse" @modalClose="fnReservModelClose"
			@reserveRefuse="fnReserveRefuse" @reserveChange="fnReserveChange" />

		<ModalTreatementReceipt ref="refModalTreatementReceipt" v-if="flagTreatementReceipt"
							@modalClose="flagTreatementReceipt = false" @alertMessage="fnAlertMessage" />

		<Loading v-if="loading" />

		<NoAuth v-if="authMenu" />
		
		<CloseSetting v-if="popCloseSetting" ref="refCloseSetting" />
	</div>
</template>

<style scoped>
.operation-schedule-wrap {
	width: 100%;
	display: flex;

	.sidebar {
		z-index: 1;
		position: relative;
		min-width: 0;
		width: 0;

		height: calc(100vh - 40px);

		transition: all 0.5s;

		&.open {
			min-width: 300px;
			width: 300px;
			border-right: 1px solid #ccc;
		}

		.btn-wrap {
			position: absolute;

			width: 20px;
			top: 10px;
			right: -20px;

			display: flex;
			height: 30px;

			justify-content: center;
			align-items: center;

			border-radius: 0 5px 5px 0;

			background-color: #009fe3;

			cursor: pointer;
		}
	}

	.content-wrap {
		flex: 1 1 0;
		z-index: 9;

		background-color: #fff;

		.content {
			padding: 0 2px;

			.content-top {
				display: flex;

				div {
					flex: 1 1 0;
				}

				.patient-search {
					flex: none;
					width: 330px;
					padding: 5px;

					label {
						display: inline-block;
						width: 60px;
					}

					* {
						vertical-align: middle;
					}

					select,
					input {
						height: 26px;
					}

					input {
						width: 80px;
					}

					button {
						display: inline-flex;
						align-items: center;
						margin-left: 1px;

						height: 26px;

						background-color: #fff;

						cursor: pointer;
					}

					.selectedPatient {
						display: inline-block;

						margin-left: 5px;
						width: 70px;
						height: 40px;
					}
				}

				.calendar-display {
					display: flex;
					align-items: center;
					justify-content: center;
					max-width: 240px;
					min-width: 200px;
					font-size: 18px;
				}

				.status-display {
					display: flex;
					align-items: center;
					justify-content: end;

					div {
						text-align: right;

						.department-wrap {
							margin-right: 10px;

							span {
								input {
									vertical-align: middle;
									margin-right: 5px;
								}

								margin-right: 10px;
							}
						}
					}
				}
			}
		}
	}
}
</style>
