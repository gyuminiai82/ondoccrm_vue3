<script setup>
import { ref, onMounted, onUnmounted, inject, watch } from 'vue';
import { commonStore } from '@/stores/common';
import { calendarStore } from '@/stores/calendar';
import { settingStore } from '@/stores/setting';
import { setcolorStore } from '@/stores/setcolor';
import { departmentStore } from '@/stores/department';
import { onlineReserveDoctalkStore } from '@/stores/onlineReserveDoctalk';
import { operationScheduleClosedStore } from '@/stores/operationScheduleClosed';
import { operationScheduleStore } from '@/stores/operationSchedule';
import { operationScheduleStatusStore } from '@/stores/operationScheduleStatus';
import { treatementItemStore } from '@/stores/treatementItem';
import { usrmngrSelectRelationStore } from '@/stores/usrmngrSelectRelation';
import TextSpan from '../common/TextSpan.vue';
import IconSearch from '../icons/IconSearch.vue';
import CloseSetting from '../popupmenu/CloseSetting.vue';
import ItemRightMenu from '../popupmenu/ItemRightMenu.vue';
import PatientInfo from '@/popup/PatientInfo.vue';
import Loading from '../common/Loading.vue';
import dayjs from 'dayjs';

const util = inject('util');
const stringUtil = inject('stringUtil');

const storeCommon = commonStore();
const storeCalendar = calendarStore();
const storeSetting = settingStore();
const storeDepartment = departmentStore();
const storeSetcolor = setcolorStore();
const storeOperationScheduleClosed = operationScheduleClosedStore();
const storeOperationSchedule = operationScheduleStore();
const storeOperationScheduleStatus = operationScheduleStatusStore();
const storeTreatementItem = treatementItemStore();
const storeOnlineReserveDoctalk = onlineReserveDoctalkStore();
const storeUsrmngrSelectRelation = usrmngrSelectRelationStore();

const arrTimeTable = ref();

const tempTableHeader = ref();
const tempTableBody = ref();
const tempObjCellSize = ref();

const popCloseSetting = ref(false);
const refCloseSetting = ref();
const popItemRightMenu = ref(false);
const refItemRightMenu = ref();
const popPatientInfo = ref(false);
const refPatientInfo = ref();

const scheduleAction = ref('insert');

const loading = ref(false);

//event
let selectedItem = null;
let selectedItemClone = null;
let startCell = null;

let tempMousePos = null;
let tempSelectedCell = null;
let tempClickCell = null;
let itemCopying = null;

let itemScheduleAction = null;
let itemDirectMove = null;
let tempCheckCellPos = null; //예약이 있는 cell클릭시 tempCell 제거(마우스 오른쪽 click)

let selectedCellItem = null; //아이템 클릭시 아이템
let selectedCellItemMove = null; //아이템 클릭후 복사되어 움직이는 아이템

watch(
	() => storeCommon.flagNavMenu,
	flagNavMenu => {
		setCellSize();
	}
);

watch(
	() => storeCommon.flagCalendar,
	flagCalendar => {
		for (let i = 0; i < 50; i++) {
			setTimeout(() => {
				setCellSize();
			}, i * 10);
		}
	}
);

watch(
	() => storeCommon.flagCalendarColumn,
	flagCalendarColumn => {
		setCellSize();
	}
);

const dataLoading = () => {
	try {
		storeSetting.treatementItem.forEach(() => { });
		storeSetting.departmentCate.forEach(() => { });
		storeSetting.scheduleStatus.forEach(() => { });
		storeSetting.setcolor.forEach(() => { });
		storeSetting.doctorData.forEach(() => { });
		storeUsrmngrSelectRelation.list.forEach(() => { });
		if (storeSetting.openTime == undefined) {
			throw new Error('error openTime');
		}
	} catch (error) {
		let tempArr = [];

		//부서정보 가져오기기
		storeDepartment
			.getDepartmentList()
			.then(arr => {
				arr.forEach(obj => {
					if (obj.use_yn == 'Y')
						tempArr.push({ name: obj.department_name, idx: obj.department_idx, number: obj.department_number });
				});

				storeSetting.departmentCate = ref(tempArr);
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.departmentCate = ref([]);
			})
			.finally(() => { });

		storeSetting
			.getSetting()
			.then(obj => {
				let tempObjSetting = obj[0];

				let openTime = {
					Mon: tempObjSetting.open_time_monday,
					Tue: tempObjSetting.open_time_tuesday,
					Wed: tempObjSetting.open_time_wednesday,
					Thu: tempObjSetting.open_time_thursday,
					Fri: tempObjSetting.open_time_friday,
					Sat: tempObjSetting.open_time_saturday,
					Sun: tempObjSetting.open_time_sunday,
				};

				let closeTime = {
					Mon: tempObjSetting.close_time_monday,
					Tue: tempObjSetting.close_time_tuesday,
					Wed: tempObjSetting.close_time_wednesday,
					Thu: tempObjSetting.close_time_thursday,
					Fri: tempObjSetting.close_time_friday,
					Sat: tempObjSetting.close_time_saturday,
					Sun: tempObjSetting.close_time_sunday,
				};

				let lunchTime = { startTime: tempObjSetting.lunch_start_time, endTime: tempObjSetting.lunch_end_time };

				storeSetting.openTime = ref(openTime);
				storeSetting.closeTime = ref(closeTime);
				storeSetting.lunchTime = ref(lunchTime);

				console.log(tempObjSetting);

				storeSetting.setColorUseYn = ref(tempObjSetting.status_setcolor_use_yn);
				storeSetting.setColorChangeUseYn = ref(tempObjSetting.status_setcolor_change_use_yn);
				storeSetting.onlineReserveYn = ref(tempObjSetting.online_reserve_yn);
				storeSetting.smsUseYn = ref(tempObjSetting.sms_use_yn);
				storeSetting.smsKakaoUseYn = ref(tempObjSetting.sms_kakao_use_yn);

				storeSetting.statusColor = ref({
					status_first_background_color: tempObjSetting.status_first_background_color,
					status_first_color: tempObjSetting.status_first_color,
					status_re_background_color: tempObjSetting.status_re_background_color,
					status_re_color: tempObjSetting.status_re_color,
				});
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.openTime = ref({});
				storeSetting.closeTime = ref({});
				storeSetting.lunchTime = ref({});
				storeSetting.setColorUseYn = ref('N');
				storeSetting.setColorChangeUseYn = ref('N');
				storeSetting.onlineReserveYn = ref('N');
				storeSetting.smsUseYn = ref('N');
				storeSetting.smsKakaoUseYn = ref('N');
				storeSetting.statusColor = ref({});
			})
			.finally(() => { });

		storeTreatementItem
			.getTreatementItemListSearch()
			.then(obj => {
				storeSetting.treatementItem = ref(obj);
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.treatementItem = ref([]);
			})
			.finally(() => { });

		storeOperationScheduleStatus
			.getOperationScheduleStatusList()
			.then(obj => {
				storeSetting.scheduleStatus = ref(obj);
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.scheduleStatus = ref([]);
			})
			.finally(() => { });

		storeSetcolor
			.getSetcolorList()
			.then(obj => {
				storeSetting.setcolor = ref(obj);
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.setcolor = ref([]);
			})
			.finally(() => { });

		storeUsrmngrSelectRelation.getList().then(obj => {
			storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
			storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
			storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
		});

		storeSetting
			.getDoctor()
			.then(obj => {
				storeSetting.doctorList = obj;
			})
			.catch(error => {
				//에러시에 값을 넣어줘야 무한루프에 빠지지 않음
				storeSetting.doctorData = ref([]);
			})
			.finally(() => { });

		return false;
	}

	return true;
};

let tempCount = 0;
onMounted(() => {
	const dataLoadingComplete = () => {
		if (dataLoading()) {
			console.log('complete');
			drawGrid();

			//휴진정보 가져오기
			fnOperationScheduleClosed();
			//스케줄정보 가져오기
			fnOperationSchedule();
		} else {
			tempCount++;
			if (tempCount > 5) return;
			setTimeout(() => {
				dataLoadingComplete();
			}, 500);
		}
	};

	dataLoadingComplete();

	util.setEvent('mousedown', document.querySelector('body'), bodyMouseDown);
	util.setEvent('mousemove', document.querySelector('body'), bodyMouseMove);
	util.setEvent('mouseup', document.querySelector('body'), bodyMouseUp);
	util.setEvent('mouseleave', document.querySelector('body'), bodyMouseLeave);
	util.setEvent('dblclick', document.querySelector('body'), bodyMouseDbclick);

	document.addEventListener('resize', onResize);
	window.addEventListener('resize', onResize);
});

onUnmounted(() => {
	document.querySelector('body').removeEventListener('mousedown', bodyMouseDown);
	document.querySelector('body').removeEventListener('mousemove', bodyMouseMove);
	document.querySelector('body').removeEventListener('mouseup', bodyMouseUp);
	document.querySelector('body').removeEventListener('mouseleave', bodyMouseLeave);
	document.querySelector('body').removeEventListener('dblclick', bodyMouseDbclick);

	document.removeEventListener('resize', onResize);
	window.removeEventListener('resize', onResize);
});

const fnOperationScheduleClosedRefresh = () => {
	storeOperationScheduleClosed.getOperationScheduleClosedList(storeCalendar.now.format('YYYYMMDD')).then(data => {
		if (JSON.stringify(storeOperationScheduleClosed.operationScheduleClosedList) != JSON.stringify(data)) {
			storeOperationScheduleClosed.operationScheduleClosedList = data;

			let tempArrayBlock = document.querySelectorAll('.schedule .block');

			//기존 휴진설정 삭제후
			tempArrayBlock.forEach(ele => {
				ele.classList.remove('block');
			});

			//기존 휴진설정 다시적용
			data.forEach(obj => {
				let find = '.cell_' + obj.department_idx + '_' + obj.department_number + '_' + obj.schedule_time;
				let cell = document.querySelector(find);

				if (cell) cell.classList.add('block');
			});
		}
	});
};

const fnOperationScheduleRefresh = () => {
	console.log('fnOperationScheduleRefresh');
	storeOperationSchedule
		.getOperationSchedulePatientList(storeCalendar.now.format('YYYYMMDD'))
		.then(data => {
			document.querySelectorAll('.department_count').forEach(ele => {
				ele.innerHTML = '0';
			})
			storeOperationSchedule.operationSchedulePatientList = data;

			document.querySelectorAll('.item').forEach(item => {
				item.remove();
			})

			data.forEach(obj => {
				createItem(obj);
			});
		})
		.catch(error => { })
		.finally(() => { });
};

const fnOperationScheduleClosed = () => {
	storeOperationScheduleClosed
		.getOperationScheduleClosedList(storeCalendar.now.format('YYYYMMDD'))
		.then(data => {
			storeOperationScheduleClosed.operationScheduleClosedList = data;
			data.forEach(obj => {
				let find = '.cell_' + obj.department_idx + '_' + obj.department_number + '_' + obj.schedule_time;
				let cell = document.querySelector(find);

				if (cell) cell.classList.add('block');
			});
		})
		.catch(error => { })
		.finally(() => { });
};

const fnOperationSchedule = () => {
	storeOperationSchedule.operationSchedulePatientList = null;
	storeOperationSchedule
		.getOperationSchedulePatientList(storeCalendar.now.format('YYYYMMDD'))
		.then(data => {
			document.querySelectorAll('.department_count').forEach(ele => {
				ele.innerHTML = '0';
			})
			storeOperationSchedule.operationSchedulePatientList = data;
			
			data.forEach(obj => {
				createItem(obj);
			});
		})
		.catch(error => { })
		.finally(() => { });
};

const onResize = () => {
	console.log('Schedule onResize');

	setCellSize();
};

const setCellSize = () => {
	//사이즈 변경시 임시선택영역 제거
	document.querySelectorAll('.tempCell').forEach(tempCell => {
		tempCell.remove();
	});

	let cell = document.querySelector('.cell');

	if (cell) {
		tempObjCellSize.value = cell.getBoundingClientRect();
		tempObjCellSize.value.tenMinuteHeight = cell.getBoundingClientRect().height / 3;
	}

	//사이즈변경시 예약정보 사이즈도 같이 변경
	document.querySelectorAll('.cell .item').forEach(ele => {
		let tempObj = JSON.parse(decodeURI(ele.querySelector('input[name=item]').value));

		ele.style.width = tempObjCellSize.value.width - 1 + 'px';
		ele.style.height = tempObjCellSize.value.tenMinuteHeight * (tempObj.treatement_time / 10) - 1 + 'px';
	});
};

const checkEvent = e => {
	if (e.target.closest('.modal-form-operation-schedule')) return true;
	if (e.target.closest('.modal-reserve-cancel')) return true;
	if (e.target.closest('.modal-form-treatement')) return true;
	if (e.target.closest('.modal-form-patient')) return true;
	if (e.target.closest('.modal-patient-search')) return true;
	if (e.target.closest('.topbar')) return true;
	if (e.target.closest('.online-reserve-wrap')) return true;
	if (e.target.closest('.popup-wrap')) return true;
	if (e.target.closest('.patient-info-wrap')) return true;
	if (e.target.closest('.cid-call-wrap')) return true;
};

const bodyMouseDown = e => {
	if (checkEvent(e)) return;

	if (itemDirectMove && !e.target.closest('.selected-patient-wrap')) return;

	//상단 선택된 환자(회색) 선택시 && 왼쪽 마우스 클릭
	if (e.target.closest('.item-move') && e.which == 1) {
		//기존 선택된 선택셀을 삭제
		document.querySelectorAll('.tempCell').forEach(tempCell => {
			tempCell.remove();
		});

		selectedItem = e.target.closest('.item-move');
		selectedItem.style.opacity = 0.5;

		return;
	}

	//스케줄 선택 && 왼쪽 마우스 클릭
	if (e.target.closest('.item') && e.which == 1) {
		//기존 선택된 선택셀을 삭제
		document.querySelectorAll('.tempCell').forEach(tempCell => {
			tempCell.remove();
		});

		selectedCellItem = e.target.closest('.item');
		selectedCellItem.style.opacity = 0.5;
	}

	let cell = e.target.closest('.cell');
	let tempCell = e.target.closest('.tempCell');
	let item = e.target.closest('.item');

	// if(e.which == 2) {
	//     if(item) {
	//         popPatientInfo.value = true

	//         setTimeout(() => {
	//             refPatientInfo.value.setPosition({x: e.pageX, y: e.pageY})
	//             refPatientInfo.value.init(JSON.parse(decodeURI(item.querySelector('input[name=item]').value)))
	//         }, 1)
	//     }

	//     return
	// }

	if (itemCopying) {
		//스케줄 복사중
		//e.which: 1(왼쪽버튼), 2(휠버튼), 3(오른쪽버튼)
		if (e.which == 3) return;

		let tempObj = JSON.parse(decodeURI(itemCopying.querySelector('input[name=item]').value));
		let cellObj = JSON.parse(cell.querySelector('input[name=item]').value);

		tempObj = { ...tempObj, ...cellObj };
		tempObj.schedule_date = storeCalendar.now.format('YYYYMMDD');

		//todo 스케줄 db 저장
		createItem(tempObj);

		itemCopying = null;
		return;
	}

	//휴진설정/휴진설정취소
	let settingBlock = e.target.closest('.setting-block');
	if (settingBlock) {
		let tempArr = [];
		//todo 휴진설정 db저장

		let arrSelectedCell = util.getSelectedCell(document.querySelector('.tempCell'), document.querySelectorAll('.cell'));
		arrSelectedCell.forEach(cell => {
			let tempObj = JSON.parse(cell.querySelector('input[name=department]').value);
			tempArr.push({ ...tempObj, ...{ schedule_date: storeCalendar.now.format('YYYYMMDD') } });

			cell.classList.add('block');
		});

		storeOperationScheduleClosed
			.insertOperationScheduleClosed({ arrOperationScheduleClosed: JSON.stringify(tempArr) })
			.then(data => {
				if (data.status == '200') {
				}
			})
			.catch(error => {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');

				//에러 발생시 설정한 영역 삭제
				arrSelectedCell.forEach(cell => {
					cell.classList.remove('block');
				});
			})
			.finally(() => { });

		document.querySelectorAll('.guideHeader').forEach(cell => {
			cell.classList.remove('guideHeader');
		});

		//기존 선택된 선택셀을 삭제
		document.querySelectorAll('.tempCell').forEach(tempCell => {
			tempCell.remove();
		});

		//popCloseSetting.value = false;
		emit('popCloseSetting', {action: false});

		return;
	}

	let settingBlockCancel = e.target.closest('.setting-block-cancel');
	if (settingBlockCancel) {
		let tempArr = [];
		//todo 휴진취소설정 db저장

		let arrSelectedCell = util.getSelectedCell(document.querySelector('.tempCell'), document.querySelectorAll('.cell'));
		arrSelectedCell.forEach(cell => {
			if (cell.classList.contains('block')) {
				//휴진설정이 되어있는 셀만 적용
				let tempObj = JSON.parse(cell.querySelector('input[name=department]').value);
				tempArr.push({ ...tempObj, ...{ schedule_date: storeCalendar.now.format('YYYYMMDD') } });

				cell.classList.remove('block');
			}
		});

		storeOperationScheduleClosed
			.deleteOperationScheduleClosed({ arrOperationScheduleClosed: JSON.stringify(tempArr) })
			.then(data => {
				if (data.status == '200') {
				}
			})
			.catch(error => {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');

				//에러 발생시 설정한 영역 삭제
				arrSelectedCell.forEach(cell => {
					cell.classList.add('block');
				});
			})
			.finally(() => { });

		document.querySelectorAll('.guideHeader').forEach(cell => {
			cell.classList.remove('guideHeader');
		});

		//기존 선택된 선택셀을 삭제
		document.querySelectorAll('.tempCell').forEach(tempCell => {
			tempCell.remove();
		});

		//popCloseSetting.value = false;
		emit('popCloseSetting', {action: false});

		return;
	}

	//상태변경/예약취소/예약복사
	let statusChange = e.target.closest('.status-change');
	if (statusChange) {
		let tempObjScheduleOperation = JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value));
		let tempObjStatus = JSON.parse(statusChange.querySelector('input[name=status]').value);

		//같은 상태로 변경하는 경우 return
		if (tempObjScheduleOperation.status_idx === tempObjStatus.status_idx) {
			popItemRightMenu.value = false;

			//카운트 재시작
			fnRefreshTimeStart();
			return
		}

		if (storeSetting.setColorChangeUseYn === 'N') {
			tempClickCell.style.backgroundColor = tempObjStatus.background_color;
			tempClickCell.style.color = tempObjStatus.color;
		}

		loading.value = true;
		storeOperationSchedule
			.updateOperationScheduleStatus({
				operation_schedule_idx: tempObjScheduleOperation.operation_schedule_idx,
				status_idx: tempObjStatus.status_idx,
			})
			.then(data => {
				if (data.status == '200') {
					let search = new RegExp(tempObjStatus.status_idx, 'i');

					let tempStatus = storeSetting.scheduleStatus.filter(elem => {
						return search.test(elem.status_idx);
					});

					let backgroundColor = '#efefef';
					let color = '#000000';

					if (tempObjStatus.status_idx > 0) {
						//status_idx값이 없거나 0이면 상태값 없음 crm_setting에서 초/재진에 따른 색상 지정에서 가져옴
						if (tempStatus.length >= 1) {
							backgroundColor = tempStatus[0].background_color;
							color = tempStatus[0].color;
						}

						if (storeSetting.setColorChangeUseYn === 'Y') {
							let selSetcolor = storeSetting.setcolor.find(sel => {
								return sel.setcolor_idx === tempObjScheduleOperation.setcolor_idx;
							});

							if (selSetcolor) {
								backgroundColor = selSetcolor.background_color;
								color = selSetcolor.color;
							}
						}
					} else {
						//상태값 없는 경우
						if (tempObjScheduleOperation.visit_type === 'first') {
							backgroundColor = storeSetting.statusColor.status_first_background_color;
							color = storeSetting.statusColor.status_first_color;
						} else if (tempObjScheduleOperation.visit_type === 're') {
							backgroundColor = storeSetting.statusColor.status_re_background_color;
							color = storeSetting.statusColor.status_re_color;
						}

						if (storeSetting.setColorUseYn === 'Y') {
							//고객지정색값 처리
							let selSetcolor = storeSetting.setcolor.find(sel => {
								return sel.setcolor_idx === tempObjScheduleOperation.setcolor_idx;
							});

							if (selSetcolor) {
								backgroundColor = selSetcolor.background_color;
								color = selSetcolor.color;
							}
						}
					}

					tempObjScheduleOperation.status_idx = tempObjStatus.status_idx;
					tempClickCell.querySelector('input[name=item]').value = encodeURI(JSON.stringify(tempObjScheduleOperation));

					tempClickCell.style.backgroundColor = backgroundColor;
					tempClickCell.style.color = color;

				}
			})
			.catch(error => {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			})
			.finally(() => {
				//카운트 재시작
				fnRefreshTimeStart();
				loading.value = false;
			});

		popItemRightMenu.value = false;
		return;
	}

	let statusReset = e.target.closest('.status-reset');
	if (statusReset) {
		let tempObjScheduleOperation = JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value));

		if (tempObjScheduleOperation.status_idx === '0') {
			popItemRightMenu.value = false;

			//카운트 재시작
			fnRefreshTimeStart();
			return
		}

		let backgroundColor = '#efefef';
		let color = '#000000';

		loading.value = true;
		storeOperationSchedule
			.updateOperationScheduleStatus({
				operation_schedule_idx: tempObjScheduleOperation.operation_schedule_idx,
				status_idx: '0',
			})
			.then(data => {
				if (data.status == '200') {
					//상태값 없는 경우
					if (tempObjScheduleOperation.visit_type === 'first') {
						backgroundColor = storeSetting.statusColor.status_first_background_color;
						color = storeSetting.statusColor.status_first_color;
					} else if (tempObjScheduleOperation.visit_type === 're') {
						backgroundColor = storeSetting.statusColor.status_re_background_color;
						color = storeSetting.statusColor.status_re_color;
					}

					if (storeSetting.setColorUseYn === 'Y') {
						//고객지정색값 처리
						let selSetcolor = storeSetting.setcolor.find(sel => {
							return sel.setcolor_idx === tempObjScheduleOperation.setcolor_idx;
						});

						if (selSetcolor) {
							backgroundColor = selSetcolor.background_color;
							color = selSetcolor.color;
						}
					}

					tempObjScheduleOperation.status_idx = '0';
					tempClickCell.querySelector('input[name=item]').value = encodeURI(JSON.stringify(tempObjScheduleOperation));

					tempClickCell.style.backgroundColor = backgroundColor;
					tempClickCell.style.color = color;
				}
			})
			.catch(error => {
				console.log(error);
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			})
			.finally(() => {
				//카운트 재시작
				fnRefreshTimeStart();
				loading.value = false;
			});
	}

	let treatementReceipt = e.target.closest('.treatement-receipt');
	if (treatementReceipt) {
		emit('treatementReceipt', JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value)));

		popItemRightMenu.value = false;
		return;
	}

	let reserveMove = e.target.closest('.reserve-move');
	if (reserveMove) {
		itemScheduleAction = tempClickCell;
		emit('selectedPatient', JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value)));
		setTimeout(() => {
			//상단 회색 현재 선택 환자
			itemDirectMove = document.querySelector('.selected-patient-wrap');
		}, 300);
		//todo tempClickcell db에서 삭제

		tempClickCell = null;
		popItemRightMenu.value = false;
		scheduleAction.value = 'update';
		return;
	}
	let reserveCopy = e.target.closest('.reserve-copy');
	if (reserveCopy) {
		itemScheduleAction = tempClickCell;
		emit('selectedPatient', JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value)));
		setTimeout(() => {
			itemDirectMove = document.querySelector('.selected-patient-wrap');
		}, 300);

		tempClickCell = null;
		popItemRightMenu.value = false;
		scheduleAction.value = 'insert';
		return;
	}
	let reserveCancel = e.target.closest('.reserve-cancel');
	if (reserveCancel) {
		//삭제기능으로 변경됨

		//todo 취소시 사유 작성
		// storeOperationSchedule.deleteOperationSchedule(JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value)))
		// .then((data) => {
		//     if(data.status == '200') {
		//     }
		// })
		// .catch((error) => {
		//     emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요')
		// })
		// .finally(() => {
		// })
		// tempClickCell.remove()

		let tempObj = JSON.parse(decodeURI(tempClickCell.querySelector('input[name=item]').value))

		storeOperationSchedule.cntReserveRelation(tempObj.operation_schedule_idx)
		.then(cnt => {
			if(cnt > 0) {
				emit('alertMessage', '상담/진료/수납 내역이 있는 예약은 삭제하실 수 없습니다.')
			} else {
				emit('confirmReserveCancel', tempObj);
			}

			popItemRightMenu.value = false;
		})
	
		return;
	}

	//popCloseSetting.value = false;
	emit('popCloseSetting', {action: false});
	popItemRightMenu.value = false;

	if (item && e.which == 3) {
		//item(schedule)이 있으면 오른쪽 키 인식하여 메뉴 노출
		if (e.which == 3) {
			//마우스 오른쪽
			tempClickCell = item;
			popItemRightMenu.value = true;

			setTimeout(() => {
				refItemRightMenu.value.init(JSON.parse(decodeURI(item.querySelector('input[name=item]').value)));
				refItemRightMenu.value.setPosition({ x: e.pageX, y: e.pageY });
			}, 1);
		}
	} else {
		if (e.which == 1) {
			//마우스 왼쪽
			//더블클릭 체크가 안되서 해당 문장 삽입(클릭시 상위에 선택 cell이 삽입되서 더블클릭 체크 안됨)
			if (tempMousePos != null && tempMousePos.x == e.pageX && tempMousePos.y == e.pageY) {
				//tempCell이 상위에 있어서 cell선택이 안될경우 좌표로 cell정보 가져옴
				if (!tempSelectedCell) {
					tempSelectedCell = util.getCursorCell(document.querySelectorAll('.cell'), { x: e.pageX, y: e.pageY });
				}

				//schedule 외의 영역에서 더블클릭시 에러 발생하여 추가
				if (!tempSelectedCell) return;

				let tempObjItem = {};

				let tempObjDepartment = JSON.parse(tempSelectedCell.querySelector('input[name=department]').value);
				if (tempSelectedCell.querySelector('input[name=item]'))
					tempObjItem = JSON.parse(decodeURI(tempSelectedCell.querySelector('input[name=item]').value));
				tempObjDepartment.schedule_date = storeCalendar.now.format('YYYYMMDD');

				if (tempObjItem.hpno) {
					let hpno = tempObjItem.hpno.replaceAll('-', '').replaceAll('.', '').replaceAll('/', '').replaceAll(' ', '');
					tempObjItem.hpno1 = hpno.substr(0, 3);
					tempObjItem.hpno2 = hpno.substr(3, 4);
					tempObjItem.hpno3 = hpno.substr(7, 4);
				}

				if (tempObjItem.birthday) {
					let birthday = tempObjItem.birthday.replaceAll('-', '').replaceAll('.', '').replaceAll('/', '').replaceAll(' ', '');
					tempObjItem.birthday_year = birthday.substr(0, 4);
					tempObjItem.birthday_month = birthday.substr(4, 2);
					tempObjItem.birthday_day = birthday.substr(6, 2);
				}

				//cell 더블클릭시 입력창 띄우기
				//console.log(tempObjDepartment, tempObjItem);
				if (selectedCellItem) {
					selectedCellItem.style.opacity = 1;
					selectedCellItem = null;
				}

				emit('cellDbClick', { ...tempObjDepartment, ...tempObjItem });

				return;
			}

			tempMousePos = { x: e.pageX, y: e.pageY };
			tempSelectedCell = cell;

			//기존 선택된 선택셀을 삭제
			document.querySelectorAll('.tempCell').forEach(tempCell => {
				tempCell.remove();
			});

			//템프(흐린 하얀)셀 생성
			if (cell) {
				let cellItem = cell.querySelector('.item');
				if (cellItem) {
					//셀 아이템을 클릭하면 드로잉 시도
					cellItem.classList.add('moving');
				} else {
					startCell = cell;
					//tempCell 삽입
					util.createTemp(cell.getBoundingClientRect());
				}
			}

			//선택cell 위에 클릭한경우 해당 클릭 위치에만 선택되게 해야함
			if (tempCell) {
				//위치값으로 cell가져옴
				let posCell = util.getCursorCell(document.querySelectorAll('.cell'), { x: e.pageX, y: e.pageY });

				startCell = posCell;
				util.createDiv(posCell.getBoundingClientRect());
			}

			setTimeout(() => {
				tempMousePos = null;
				tempSelectedCell = null;
			}, 500);
		} else if (e.which == 3) {
			//마우스 오른쪽
			if (tempCell) {
				emit('popCloseSetting', {action: true, position: { x: e.pageX, y: e.pageY }});
				//popCloseSetting.value = true;
				// setTimeout(() => {
				// 	refCloseSetting.value.setPosition({ x: e.pageX, y: e.pageY });
				// }, 1);
			} else {
				document.querySelectorAll('.tempCell').forEach(tempCell => {
					tempCell.remove();
				});

				if (cell) {
					startCell = cell;
					//tempCell 삽입
					util.createTemp(cell.getBoundingClientRect());
					emit('popCloseSetting', {action: true, position: { x: e.pageX, y: e.pageY }});
					// popCloseSetting.value = true;
					// setTimeout(() => {
					// 	refCloseSetting.value.setPosition({ x: e.pageX, y: e.pageY });
					// }, 1);
				}
			}
		}
	}

	//선택부분 헤더 표시
	document.querySelectorAll('.guideHeader').forEach(ele => {
		ele.classList.remove('guideHeader');
	});
	let selectedCell = document.querySelector('.tempCell');
	if (selectedCell) {
		//헤더, 타임 선택표시
		let tempGuideHeader = util.getCursorHead(selectedCell, document.querySelectorAll('.thRoom'), document.querySelectorAll('.thTime'));
		tempGuideHeader.forEach(ele => {
			ele.classList.add('guideHeader');
		});
	}

	if(cell && cell.querySelector('.item')) fnRefreshTimePause();
};

const bodyMouseMove = e => {
	if (checkEvent(e)) return;

	if (selectedItem) {
		if (!document.querySelector('.item-moving')) {
			let tagItem = '';
			tagItem =
				'<div class="item-moving" style="left: ' + e.pageX + 'px; top: ' + e.pageY + 'px">' + selectedItem.innerHTML + '</div>';

			document.querySelector('body').insertAdjacentHTML('beforeend', tagItem);
		} else {
			document.querySelector('.item-moving').style.top = e.pageY - 20 + 'px';
			document.querySelector('.item-moving').style.left = e.pageX - 30 + 'px';
		}

		return;
	}

	//스케줄 클릭후 이동 중
	if (selectedCellItem) {
		if (selectedCellItemMove) {
			//이동중이면
			selectedCellItemMove.style.top = e.pageY - 20 + 'px';
			selectedCellItemMove.style.left = e.pageX - 30 + 'px';
		} else {
			selectedCellItemMove = selectedCellItem.cloneNode(true);
			selectedCellItemMove.classList.add('item-selected-moving');
			selectedCellItemMove.style.opacity = 1;
			selectedCellItemMove.style.top = e.pageY - 20 + 'px';
			selectedCellItemMove.style.left = e.pageX - 30 + 'px';

			document.querySelector('body').appendChild(selectedCellItemMove);
		}
	}

	let cell = e.target.closest('.cell');
	let tempCell = e.target.closest('.tempCell');

	if (e.which == 3) return;

	//시작한 cell이 있고 드래그한 부분이 cell인경우 tempCell크기를 조정
	if (startCell) {
		//위치값으로 cell가져옴
		let posCell = util.getCursorCell(document.querySelectorAll('.cell'), { x: e.pageX, y: e.pageY });

		if (posCell) {
			let propObj = posCell.getBoundingClientRect();

			let width = propObj.x + propObj.width - startCell.getBoundingClientRect().x;
			let height = propObj.y + propObj.height - startCell.getBoundingClientRect().y;

			if (width > 0 && height > 0) {
				//오른쪽 아래로
				//console.log('오른쪽 아래로')
				document.querySelector('.tempCell').style.left = startCell.getBoundingClientRect().x + 'px';
				document.querySelector('.tempCell').style.top = startCell.getBoundingClientRect().y + 'px';
				document.querySelector('.tempCell').style.width = width + 'px';
				document.querySelector('.tempCell').style.height = height + 'px';
			} else if (width > 0 && height <= 0) {
				//오른쪽 위로
				//console.log('오른쪽 위로', posCell.getBoundingClientRect().y )
				document.querySelector('.tempCell').style.left = startCell.getBoundingClientRect().x + 'px';
				document.querySelector('.tempCell').style.top = posCell.getBoundingClientRect().y + 'px';
				document.querySelector('.tempCell').style.width = width + 'px';
				document.querySelector('.tempCell').style.height =
					startCell.getBoundingClientRect().y - posCell.getBoundingClientRect().y + posCell.getBoundingClientRect().height + 'px';
			} else if (width <= 0 && height > 0) {
				//왼쪽 아래로
				//console.log('왼쪽 아래로')
				document.querySelector('.tempCell').style.left = posCell.getBoundingClientRect().x + 'px';
				document.querySelector('.tempCell').style.top = startCell.getBoundingClientRect().y + 'px';
				document.querySelector('.tempCell').style.width =
					startCell.getBoundingClientRect().x - posCell.getBoundingClientRect().x + posCell.getBoundingClientRect().width + 'px';
				document.querySelector('.tempCell').style.height = height + 'px';
			} else if (width <= 0 && height <= 0) {
				//왼쪽 위로
				//console.log('왼쪽 위로')
				document.querySelector('.tempCell').style.left = posCell.getBoundingClientRect().x + 'px';
				document.querySelector('.tempCell').style.top = posCell.getBoundingClientRect().y + 'px';
				document.querySelector('.tempCell').style.width =
					startCell.getBoundingClientRect().x - posCell.getBoundingClientRect().x + posCell.getBoundingClientRect().width + 'px';
				document.querySelector('.tempCell').style.height =
					startCell.getBoundingClientRect().y - posCell.getBoundingClientRect().y + posCell.getBoundingClientRect().height + 'px';
			}
		}
	}

	//선택부분 헤더 표시
	let selectedCell = document.querySelector('.tempCell');
	if (selectedCell) {
		//헤더, 타임 선택표시
		document.querySelectorAll('.guideHeader').forEach(ele => {
			ele.classList.remove('guideHeader');
		});
		let tempGuideHeader = util.getCursorHead(selectedCell, document.querySelectorAll('.thRoom'), document.querySelectorAll('.thTime'));
		tempGuideHeader.forEach(ele => {
			ele.classList.add('guideHeader');
		});
	}
};

const bodyMouseUp = e => {

	if (checkEvent(e)) return;

	//이동/복사 중 상단 환자검색에 값이 없을경우 리턴
	if (itemDirectMove && !document.querySelector('.selected-patient-wrap')) return;

	if (itemDirectMove) {
		let posCell = util.getPositionCell({ x: e.clientX, y: e.clientY }, document.querySelectorAll('.cell'));

		if (posCell) {
			selectedItem = itemDirectMove;
			itemDirectMove = null;
		}
	}

	//스케줄 아이템 선택된 상태에서 해제시
	if (selectedCellItem && selectedCellItemMove) {
		//카운트 재시작
		fnRefreshTimeStart();

		let cell = util.getPositionCell({ x: e.clientX, y: e.clientY }, document.querySelectorAll('.cell'));

		if (cell == null) {
			selectedCellItem.style.opacity = 1;

			fnSelectedCancel();

			return false;
		}

		if (cell.querySelector('.item')) {
			selectedCellItem.style.opacity = 1;

			fnSelectedCancel();

			return false;
		}
		if (cell) {
			let cellObj = JSON.parse(cell.querySelector('input[name=department]').value);

			let itemObj = JSON.parse(decodeURI(selectedCellItem.querySelector('input[name=item]').value));

			let tempObj = { ...itemObj, schedule_date: storeCalendar.now.format('YYYYMMDD'), ...cellObj };

			loading.value = true;

			storeOperationSchedule
				.updateOperationScheduleMove(tempObj)
				.then(data => {
					if (data.status == '200') {
						createItem({ ...tempObj, ...{ sms_reserved_id: data.sms_reserved_id } });
						emit('initSelectedPatientAndFormOpen', { ...tempObj, ...{ sms_reserved_id: data.sms_reserved_id } });

						if (tempObj.reserve_type != 'normal') {
							//네이버 예약이 아닌 경우는 호출 안하도록
							storeOnlineReserveDoctalk.postUpdateBookingInfo({
								reservationKey: tempObj.rev_reservationkey,
								bookingKey: tempObj.rev_bookingkey,
								datetime:
									stringUtil.toDashDate(tempObj.schedule_date) + ' ' + stringUtil.toTime(tempObj.schedule_time) + ':00',
								state: '',
							});
						}
					} else {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					}
				})
				.catch(error => {
					console.log(error);
					emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
				})
				.finally(() => {
					loading.value = false;

					if (selectedCellItem) selectedCellItem.remove();
					fnSelectedCancel();
				});
		}
	} else {
		if (!selectedItem) {
			if (selectedCellItem) selectedCellItem.style.opacity = 1;
			fnSelectedCancel();
		}
	}

	//selectedItem <- 상단의 회색 환자 아이콘 담음
	if (selectedItem) {
		let posCell = util.getPositionCell({ x: e.clientX, y: e.clientY }, document.querySelectorAll('.cell'));

		if (posCell == null) {
			selectedItem.style.opacity = 1;
			if (document.querySelector('.item-moving')) document.querySelector('.item-moving').remove();
			fnSelectedCancel();

			return false;
		}
		if (posCell.querySelector('.item')) {
			selectedItem.style.opacity = 1;

			if (document.querySelector('.item-moving')) document.querySelector('.item-moving').remove();
			fnSelectedCancel();

			return false;
		}

		let cell = posCell;
		if (cell) {
			let cellObj = JSON.parse(cell.querySelector('input[name=department]').value);

			let itemObj = JSON.parse(decodeURI(selectedItem.querySelector('input[name=item]').value));

			let tempObj = { ...itemObj, schedule_date: storeCalendar.now.format('YYYYMMDD'), ...cellObj };

			if (tempObj.birthday == undefined) {
				if (itemObj.birthday_year != undefined) {
					tempObj = { ...tempObj, ...{ birthday: itemObj.birthday_year + itemObj.birthday_month + itemObj.birthday_day } };
				}
			}

			if (scheduleAction.value == 'insert') {
				loading.value = true;
				storeOperationSchedule
					.insertOperationSchedule(tempObj)
					.then(data => {
						if (data.status == '200') {
							emit('initSelectedPatientAndFormOpen', {
								...tempObj,
								...{ operation_schedule_idx: data.idx, sms_reserved_id: data.sms_reserved_id },
							});

							createItem({ ...tempObj, ...{ operation_schedule_idx: data.idx, sms_reserved_id: data.sms_reserved_id } });
						} else {
							emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
						}
					})
					.catch(error => {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					})
					.finally(() => {
						loading.value = false;						

						//카운트 재시작
						fnRefreshTimeStart();
					});

				//스케줄 이동
			} else if (scheduleAction.value == 'update') {
				loading.value = true;

				storeOperationSchedule
					.updateOperationScheduleMove(tempObj)
					.then(data => {
						if (data.status == '200') {
							itemScheduleAction.remove();
							createItem({ ...tempObj, ...{ sms_reserved_id: data.sms_reserved_id } });
							emit('initSelectedPatientAndFormOpen', { ...tempObj, ...{ sms_reserved_id: data.sms_reserved_id } });

							if (tempObj.reserve_type != 'normal') {
								//네이버 예약이 아닌 경우는 호출 안하도록
								storeOnlineReserveDoctalk.postUpdateBookingInfo({
									reservationKey: tempObj.rev_reservationkey,
									bookingKey: tempObj.rev_bookingkey,
									datetime:
										stringUtil.toDashDate(tempObj.schedule_date) +
										' ' +
										stringUtil.toTime(tempObj.schedule_time) +
										':00',
									state: '',
								});
							}
						} else {
							emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
						}
					})
					.catch(error => {
						console.log(error);
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					})
					.finally(() => {
						scheduleAction.value = 'insert';
						loading.value = false;

						//카운트 재시작
						fnRefreshTimeStart();
					});
			}
			//emit('initSelectedPatientAndFormOpen', tempObj)
		} else {
			selectedItem.style.opacity = 1;
		}

		fnSelectedCancel();

		if (document.querySelector('.item-moving')) document.querySelector('.item-moving').remove();
	}

	if (startCell) startCell = null;

	//스케줄 마우스 왼쪽 클릭하면 tempCell에 가려지는데 이때 마우스 오른쪽을 눌러 RightMenu가 보이지 않음
	// let arrSelectedCell = [];
	// if (document.querySelector('.tempCell'))
	// 	arrSelectedCell = util.getSelectedCell(document.querySelector('.tempCell'), document.querySelectorAll('.cell'));
	// if (arrSelectedCell.length == 1) {
	// 	if (arrSelectedCell[0].querySelector('.item')) {
	// 		//선택된 선택셀을 삭제
	// 		document.querySelectorAll('.tempCell').forEach(tempCell => {
	// 			tempCell.remove();
	// 		});
	// 	}
	// }
};

const bodyMouseLeave = e => {
	if (selectedCellItem) {
		selectedCellItem.style.opacity = 1;

		selectedCellItemMove.remove();

		selectedCellItem = null;
		selectedCellItemMove = null;
	}

	//카운트 재시작
	fnRefreshTimeStart();
};

const bodyMouseDbclick = e => { };

//선택된 일정 선택 취소
const fnSelectedCancel = () => {
	if (selectedItem) {
		selectedItem = null;
	}

	if (selectedCellItem) {
		selectedCellItem = null;
	}

	if (selectedCellItemMove) {
		selectedCellItemMove.remove();

		selectedCellItemMove = null;
	}

	if(!document.querySelector('.item-right-menu-wrap')) fnRefreshTimeStart();
};
//event

const init = () => {
	console.log('Schedule Day init');

	//스케쥴표 그리기
	drawGrid();

	//휴진정보 가져오기
	fnOperationScheduleClosed();
	//스케줄정보 가져오기
	fnOperationSchedule();
};

const drawGrid = () => {
	//time table
	arrTimeTable.value = util.getTimeSchedule(
		storeSetting.openTime[storeCalendar.now.locale('en').format('ddd')],
		storeSetting.closeTime[storeCalendar.now.locale('en').format('ddd')]
	);

	let tempArr = [];
	let tempHeaderArr = [];

	storeSetting.departmentCate.forEach((obj, index) => {
		if (!storeCommon.memberDepartment.includes(obj.idx)) return;
		tempHeaderArr.push(obj);
		for (let i = 1; i <= obj.number; i++) {
			let tempObj = { ...obj, number: i };
			tempArr.push(tempObj);
		}
	});

	tempTableHeader.value = tempHeaderArr;
	tempTableBody.value = tempArr;

	//점신시간 표시
	let arrLunchTime = util.getTimeSchedule(storeSetting.lunchTime.startTime, storeSetting.lunchTime.endTime);

	//화면이 그려진 후 실행되는 부분
	setTimeout(() => {
		arrLunchTime.forEach(obj => {
			let blockTd = document.querySelectorAll('.time_' + obj.idx + ' td');
			blockTd.forEach(ele => {
				ele.classList.add('lunch');
			});
		});

		let hour = dayjs().format('HH');
		let minute = dayjs().format('mm');
		if (minute >= 30) {
			minute = '30';
		} else {
			minute = '00';
		}

		let nowTimeHead = document.querySelector('.time_' + hour + minute + ' th');
		if (nowTimeHead) nowTimeHead.classList.add('nowTime');

		setCellSize();
		
		let tdNumber = 1;
		tempHeaderArr.forEach(obj => {
			tdNumber += Number(obj.number);
			document.querySelectorAll('.schedule-wrap table tr td:nth-child('+tdNumber+')').forEach(td => {
				td.style.borderRight = '2px solid #000';
			});
		})
	}, 1);
};

const createItem = obj => {
	console.log(obj);
	try {
		if(document.querySelector('.department_'+obj.department_idx))
			document.querySelector('.department_'+obj.department_idx).innerText = Number(document.querySelector('.department_'+obj.department_idx).innerText) + 1;
	} catch (error) {
		
	}
	let reserve_type = '';
	if (obj.reserve_type === 'NAVER') reserve_type = '<img src="/ondoccrm/src/assets/icon_naver.jpg" class="icon">';
	if (obj.reserve_type === 'KAKAO') reserve_type = '<img src="/ondoccrm/src/assets/icon_kakao.jpg" class="icon">';
	if (obj.reserve_type === 'DAANGN') reserve_type = '<img src="/ondoccrm/src/assets/icon_ddang.jpg" class="icon">';
	//if (obj.reserve_type === 'ONDOC') reserve_type = '(web)';

	if (typeof obj.item_arr == 'string') {
		obj.item_arr = JSON.parse(obj.item_arr);
	}

	let search = new RegExp(obj.status_idx, 'i');

	let tempStatus = storeSetting.scheduleStatus.filter(elem => {
		return search.test(elem.status_idx);
	});

	let backgroundColor = '#efefef';
	let color = '#000000';

	if (obj.status_idx > 0) {
		//status_idx값이 없거나 0이면 상태값 없음 crm_setting에서 초/재진에 따른 색상 지정에서 가져옴
		if (tempStatus.length >= 1) {
			backgroundColor = tempStatus[0].background_color;
			color = tempStatus[0].color;
		}

		if (storeSetting.setColorChangeUseYn === 'Y') {
			let selSetcolor = storeSetting.setcolor.find(sel => {
				return sel.setcolor_idx === obj.setcolor_idx;
			});

			if (selSetcolor) {
				backgroundColor = selSetcolor.background_color;
				color = selSetcolor.color;
			}
		}
	} else {
		//상태값 없는 경우
		if (obj.visit_type === 'first') {
			backgroundColor = storeSetting.statusColor.status_first_background_color;
			color = storeSetting.statusColor.status_first_color;
		} else if (obj.visit_type === 're') {
			backgroundColor = storeSetting.statusColor.status_re_background_color;
			color = storeSetting.statusColor.status_re_color;
		}

		if (storeSetting.setColorUseYn === 'Y') {
			//고객지정색값 처리
			let selSetcolor = storeSetting.setcolor.find(sel => {
				return sel.setcolor_idx === obj.setcolor_idx;
			});

			if (selSetcolor) {
				backgroundColor = selSetcolor.background_color;
				color = selSetcolor.color;
			}
		}
	}

	let receptionistObj = stringUtil.toIdName(obj.receptionist_id, 'xur_id', storeSetting.receptionistList);
	let counselorObj = stringUtil.toIdName(obj.counselor_id, 'xur_id', storeSetting.counselorList);
	let doctorObj = stringUtil.toIdName(obj.doctor_id, 'bdt_license', storeSetting.doctorList);

	let itemStr = '';
	obj.item_arr.forEach((item, index) => {
		itemStr += item.item_name + '>' + item.item_detail_name;
		if (obj.item_arr.length - 1 > index) itemStr += ', ';
	});

	let itemHeight = tempObjCellSize.value.tenMinuteHeight * (obj.treatement_time / 10) - 1;

	let tagItem = '';
	tagItem =
		'<div class="item" style="\
        width: ' + (tempObjCellSize.value.width - 1) +'px;\
        height: ' + itemHeight +'px;\
        font-size: ' + storeCommon.fontSizeScale +'em;\
        line-height: ' + storeCommon.fontSizeScale +'em;\
        background-color: ' + backgroundColor +';\
        color: ' + color +';">\
        <div>' + reserve_type + obj.name + '/' + stringUtil.toDateCut(obj.birthday) + '/' + stringUtil.toGender(obj.sex) +'</div>\
		<div>' +counselorObj.xur_name +'</div>\
		<div>' +itemStr +'</div>\
		<div>' +obj.reserve_memo +'</div>\
        <input type="hidden" name="item" value="' + encodeURI(JSON.stringify(obj)) +'">\
        </div>';

	let findQuery = obj.department_idx + '_' + obj.department_number + '_' + obj.schedule_time;

	let ele = document.querySelector('.cell_' + findQuery);

	if (ele) ele.insertAdjacentHTML('beforeend', tagItem);

	let flagSetTimeout = null;

	setTimeout(() => {
		if (ele) {
			util.setEvent('mouseenter', ele.querySelector('.item'), e => {
				let ele = e.target;

				let tempPosition = ele.getBoundingClientRect();

				flagSetTimeout = setTimeout(() => {
					if (ele) {
						popPatientInfo.value = true;

						setTimeout(() => {
							if (popItemRightMenu.value) {
								return;
							}

							refPatientInfo.value.setPosition({ x: tempPosition.left, y: tempPosition.top });
							refPatientInfo.value.init(JSON.parse(decodeURI(ele.querySelector('input[name=item]').value)));
						}, 1);
					}
				}, 1000);
			});

			util.setEvent('mouseleave', ele.querySelector('.item'), e => {
				let ele = e.target;

				clearTimeout(flagSetTimeout);
			});

			util.setEvent('mousedown', ele.querySelector('.item'), e => {
				let ele = e.target;

				clearTimeout(flagSetTimeout);
			});
		}
	}, 1);
};

const fnInsertSchedule = obj => {
	//console.log('Schedule.vue fnInsertSchedule', obj)

	//기존 선택된 선택셀을 삭제
	document.querySelectorAll('.tempCell').forEach(tempCell => {
		tempCell.remove();
	});

	obj.schedule_date = obj.schedule_date.replaceAll('-', '');

	createItem(obj);
};

const fnUpdateSchedule = obj => {
	emit('scheduleUpdate', { rev_date: obj.schedule_date.replaceAll('-', '') });
};

const emit = defineEmits([
	'alertMessage',
	'cellDbClick',
	'selectedPatient',
	'initSelectedPatientAndFormOpen',
	'confirmReserveCancel',
	'scheduleUpdate',
	'treatementReceipt',
	'popCloseSetting',
]);

const {fnRefreshTimePause, fnRefreshTimeStart} = inject('method');
defineExpose({ init, fnInsertSchedule, fnUpdateSchedule, fnOperationScheduleClosedRefresh, fnOperationScheduleRefresh });
</script>

<template>
	<div class="schedule-wrap">
		<div class="schedule" v-bind:class="storeCommon.flagCalendarColumn ? 'calendar' : ''">
			<table>
				<colgroup>
					<col width="80px;" />
				</colgroup>
				<thead>
					<tr>
						<th rowspan="2"></th>
						<th v-for="(head, index) in tempTableHeader" v-bind:colspan="head.number">
							<h4><TextSpan :message="head.name" />(<span class="department_count" v-bind:class="'department_'+head.idx">0</span>)</h4>
						</th>
					</tr>
					<tr>
						<th v-for="(body, index) in tempTableBody" class="thRoom">
							<TextSpan :message="String(body.number)" />
						</th>
					</tr>
				</thead>
				<tbody>
					<tr v-for="(dayTime, index) in arrTimeTable" :key="dayTime" v-bind:class="'time_' + dayTime.idx">
						<th class="thTime">
							<TextSpan :message="dayTime.time" />
						</th>
						<td v-for="(body, index) in tempTableBody"
							v-bind:class="'cell_' + body.idx + '_' + body.number + '_' + dayTime.idx" class="cell">
							<input type="hidden" name="department" v-bind:value="JSON.stringify({ department_idx: body.idx, department_number: body.number, schedule_time: dayTime.idx })
								" />
						</td>
					</tr>
				</tbody>
			</table>
		</div>

		<ItemRightMenu v-if="popItemRightMenu" ref="refItemRightMenu" />
		<PatientInfo v-if="popPatientInfo" ref="refPatientInfo" @closePopup="popPatientInfo = false" />

		<Loading v-if="loading" />
	</div>
</template>

<style>
.schedule-wrap {
	.schedule {
		position: relative;
		height: calc(100vh - 120px);

		&.calendar {
			height: calc(100vh - 160px);
		}

		table {
			width: 100%;
			height: 100%;
			border: 1px solid #666;
			table-layout: fixed;

			thead {
				border-bottom: 2px solid #000;
			}

			tbody {
				tr {
					th {
						border-right: 2px solid #000;
					}
				}
			}

			tr {
				th {
					h4 {
						padding: 0; margin: 0; display: flex; justify-content: center; align-items: center;
						span {
							font-size: 1em;
						}
					}
					
					text-align: center;
					background-color: #fff;
					border-right: 1px solid #666;
					border-bottom: 1px solid #666;

					&.nowTime {
						background-image: linear-gradient(-45deg, #e9e9e9 0%, #cfcfcf 84%) !important;
					}

					&.guideHeader {
						background-image: linear-gradient(360deg, #ffeda4 0%, #ffe684 84%) !important;
					}
				}

				td {
					padding: 0;
					text-align: center;
					border-right: 1px solid #bbb;
					border-bottom: 1px solid #bbb;

					&.lunch {
						background-image: linear-gradient(360deg, #737373 0%, #666 84%) !important;
					}

					&.block {
						background-image: linear-gradient(360deg, #737373 0%, #666 84%) !important;
					}

					&.cell {
						cursor: cell;
					}

					.icon {
						border: 1px solid #000;
						width: 14px;
						vertical-align: middle;
						margin-right: 2px;
					}
				}
			}
		}
	}
}

.cell {
	position: relative;

	.item {
		z-index: 8;
		position: absolute;
		top: 0;
		left: 0;

		padding: 3px 1px;
		border: 1px solid #ccc;

		background-color: #efefef;
		overflow: hidden;
		white-space: nowrap;
	}
}

.tempCell {
	z-index: 9;
	position: absolute;
	top: 0;
	left: 0;
	width: 0;
	height: 0;
	border: 2px solid #000;
	background-color: #eee;

	opacity: 0.5;

	cursor: cell;
}

.item-moving {
	z-index: 999999999;
	position: absolute;
	width: 60px;
	height: 40px;
	padding: 3px;

	display: flex;
	align-items: center;
	justify-content: center;

	border: 1px solid #ccc;
	background-color: #efefef;
	border-radius: none;

	cursor: move;
}

.item-selected-moving {
	z-index: 999999999;
	text-align: center;
	position: absolute;
	padding: 3px 1px;
	border: 1px solid #ccc;

	overflow: hidden;
	white-space: nowrap;

	cursor: move;

	.icon {
		border: 1px solid #000;
		width: 14px;
		vertical-align: middle;
		margin-right: 2px;
	}
}
</style>
