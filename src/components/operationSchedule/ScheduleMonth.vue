<script setup>
import { onMounted, ref, inject, nextTick, onUnmounted } from 'vue'
import TextSpan from '../common/TextSpan.vue';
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
import dayjs from "dayjs"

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

const today = dayjs().locale('ko')
const arrWeek = ref([])
let calendarNow = "";

// 더블 클릭 발생 여부를 저장하는 플래그
let isDoubleClick = false;
// 클릭 처리 지연을 위한 타이머 변수
let clickTimer;
// 클릭 카운터 (더블클릭 감지용)
let clickCount = 0;
// 마지막 클릭 시간
let lastClickTime = 0;

let tempCount = 0;
onMounted(() => {
	//호스팅 트래픽을 너무 많이 잡아먹기에 월별에서는 리프래쉬 정지
	fnRefreshTimePause();
    storeCalendar.setCalendarInfo()

    const dataLoadingComplete = () => {
		if (dataLoading()) {
			console.log('complete');
			drawGrid();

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

	util.setEvent('mousedown', document.querySelector('.schedule-month-wrap'), MonthMouseDown);
	util.setEvent('click', document.querySelector('.schedule-month-wrap'), MonthMouseClick);
	util.setEvent('dblclick', document.querySelector('.schedule-month-wrap'), MonthMouseDbclick);
	util.setEvent('contextmenu', document.querySelector('.schedule-month-wrap'), MonthMouseRightClick);
})

onUnmounted(() => {
	const wrapElement = document.querySelector('.schedule-month-wrap');
	if (wrapElement) {
		wrapElement.removeEventListener('mousedown', MonthMouseDown);
		wrapElement.removeEventListener('click', MonthMouseClick);
		wrapElement.removeEventListener('dblclick', MonthMouseDbclick);
		wrapElement.removeEventListener('contextmenu', MonthMouseRightClick);
	}

	//페이지 벗어나면 카운트 다시 실행행
	fnRefreshTimeStart();
})

// 마우스 버튼 정보 저장 (mousedown에서 설정)
let mouseButton = 0; // 0: 왼쪽, 1: 가운데, 2: 오른쪽

const MonthMouseDown = (e) => {
	// 마우스 버튼 정보 저장
	mouseButton = e.button;
}

const MonthMouseClick = (e) => {
	if (checkEvent(e)) return;

	// 왼쪽 버튼만 처리 (0: 왼쪽, 1: 가운데, 2: 오른쪽)
	if (mouseButton !== 0) {
		return;
	}

	// 더블클릭 플래그가 true이면 클릭 이벤트를 실행하지 않음
	if (isDoubleClick) {
		return;
	}

	const currentTime = Date.now();
	const timeSinceLastClick = currentTime - lastClickTime;
	lastClickTime = currentTime;

	// 짧은 시간 내에 두 번째 클릭이 오면 더블클릭 가능성이 높음
	// (일반적으로 더블클릭은 300ms 이내에 발생)
	if (timeSinceLastClick > 0 && timeSinceLastClick < 300) {
		// 더블클릭 가능성이 높으므로 플래그를 미리 설정
		isDoubleClick = true;
		// 기존 타이머 취소
		if (clickTimer) {
			clearTimeout(clickTimer);
			clickTimer = null;
		}
		// 플래그를 일정 시간 후 리셋
		setTimeout(() => {
			isDoubleClick = false;
		}, 300);
		return;
	}

	// 클릭 카운터 증가
	clickCount++;

	// 기존 타이머가 있으면 취소
	if (clickTimer) {
		clearTimeout(clickTimer);
		clickTimer = null;
	}

	// 클릭 처리 타이머 설정 (200ms 후 실행)
	clickTimer = setTimeout(() => {
		// 더블클릭이 감지되지 않았고, 클릭 카운터가 1이면 단일 클릭으로 처리
		if (clickCount === 1 && !isDoubleClick) {
			console.log('MonthMouseClick');

			if(e.target.closest('.btn-more')) {
                const dayContent = e.target.closest('.day_content');
				if(dayContent) {
                    fnShowMorePopup(dayContent);
                }
			}
		}
		// 카운터와 타이머 초기화
		clickCount = 0;
		clickTimer = null;
	}, 200);
}

const MonthMouseDbclick = (e) => {
	if (checkEvent(e)) return;

	// 왼쪽 버튼만 처리 (0: 왼쪽, 1: 가운데, 2: 오른쪽)
	if (mouseButton !== 0) {
		return;
	}

	// 더블 클릭 플래그를 true로 설정합니다.
	isDoubleClick = true;

	// 클릭 카운터 초기화
	clickCount = 0;

	// 모든 타이머 취소
	if (clickTimer) {
		clearTimeout(clickTimer);
		clickTimer = null;
	}

	//console.log('MonthMouseDbclick');
	if(e.target.closest('.month_item')) {
		console.log('month_item');
		let tempObjItem = JSON.parse(decodeURI(e.target.closest('.month_item').querySelector('input[name=item]').value));
		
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
		
		emit('cellDbClick', tempObjItem );
	}
    
	// 더블클릭 후 발생할 수 있는 클릭 이벤트를 방지하기 위해
	// 플래그를 충분한 시간(300ms) 동안 유지한 후 false로 설정합니다.
	setTimeout(() => {
		isDoubleClick = false;
	}, 300);
}

const MonthMouseRightClick = (e) => {
	if (checkEvent(e)) {
		e.preventDefault();
		return;
	}

	// 오른쪽 클릭 처리
	console.log('MonthMouseRightClick');
	
	// 기본 컨텍스트 메뉴 방지 (필요한 경우)
	// e.preventDefault();
}

const checkEvent = e => {
	if (e.target.closest('.more-popup-wrap .popup-header')) return true;
	if (e.target.classList.contains('popup-content')) return true;
};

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

				storeSetting.setColorUseYn = ref(tempObjSetting.status_setcolor_use_yn);
				storeSetting.setColorChangeUseYn = ref(tempObjSetting.status_setcolor_change_use_yn);
				storeSetting.onlineReserveYn = ref(tempObjSetting.online_reserve_yn);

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

const init = () => {
	console.log('Schedule Month init');
	if(calendarNow == storeCalendar.now.format('YYYYMM')) return;

    storeCalendar.setCalendarInfo()

	//스케쥴표 그리기
	drawGrid();

	//스케줄정보 가져오기
	fnOperationSchedule();
};

//상단 부서 체크박스 선택만 노출
const departmentInit = () => {
	closeMorePopup()
	//스케줄정보 가져오기
	fnOperationSchedule();
};

const drawGrid = () => {
    console.log('drawGrid');

    //같은달은 수정안되도록 막기
    if(calendarNow == storeCalendar.now.format('YYYYMM')) return;

    calendarNow = storeCalendar.now.format('YYYYMM');
    
    // 기존 클래스 제거를 위해 먼저 빈 배열로 설정
    arrWeek.value = []
    
    let arrTempWeek = []
	arrTempWeek.push({'date':'일', 'day':'sunday'},
						{'date':'월', 'day':'monday'},
						{'date':'화', 'day':'tuesday'},
						{'date':'수', 'day':'wednesday'},
						{'date':'목', 'day':'thursday'},
						{'date':'금', 'day':'friday'},
						{'date':'토', 'day':'saturday'}
					)
	arrWeek.value = arrTempWeek

	setTimeout(() => {
		let tempHtml = '<div class="cell"><div class="day">\
						<div class="day_header"></div>\
						<div class="day_content">\
						</div>\
					</div></div>'

		document.querySelectorAll('.cell').forEach((ele) => {
			ele.closest('td').innerHTML = tempHtml
		})



		let calTotalNum = document.querySelectorAll('.cell').length

		//이전달 채우기
		for(let i = storeCalendar.firstDayPos - 1; i>=0; i--) {
			let prevDayPosition = (storeCalendar.firstDayPos-1) - i
			let prevDay = storeCalendar.prevCalLastDayNum - i

			let date = storeCalendar.now.subtract(1, 'month').format('YYYYMM')+(String(prevDay).padStart(2, '0'))
			date = 'date_'+date

			let ele = document.querySelectorAll('.cell')[prevDayPosition]

			ele.classList.add(date)
			ele.querySelector('.day_content').insertAdjacentHTML('beforeend', '<input type="hidden" name="date" value="'+date.substring(5)+'">')

			ele.querySelector('.day_header').innerHTML = '<span style="opacity: 0.3;">'+prevDay+'</span><span class="total-count"></span>'
			ele.style.fontSize = storeCommon.fontSizeScale + 'em'
			ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
		}

		let nextDay = 1;
		for(let i=storeCalendar.firstDayPos; i<storeCalendar.daysInMonth+storeCalendar.firstDayPos; i++) {

			let date = 'date_'+storeCalendar.now.format('YYYYMM')+(String(nextDay).padStart(2, '0'))

			let ele = document.querySelectorAll('.cell')[i]
			ele.classList.add(date)
			ele.querySelector('.day_content').insertAdjacentHTML('beforeend', '<input type="hidden" name="date" value="'+date.substring(5)+'">')

			ele.querySelector('.day_header').innerHTML = '<span>' + (nextDay++) + '</span><span class="total-count"s></span>'
			ele.style.fontSize = storeCommon.fontSizeScale + 'em'
			ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
		}

		//다음달 채우기
		nextDay = 1
		for(let i=storeCalendar.firstDayPos + storeCalendar.daysInMonth; i<calTotalNum; i++) {
			let date = storeCalendar.now.add(1, 'month').format('YYYYMM')+(String(nextDay).padStart(2, '0'))
			date = 'date_'+date

			let ele = document.querySelectorAll('.cell')[i]
			ele.classList.add(date)
			ele.querySelector('.day_content').insertAdjacentHTML('beforeend', '<input type="hidden" name="date" value="'+date.substring(5)+'">')

			ele.querySelector('.day_header').innerHTML = '<span style="opacity: 0.5;">'+(nextDay++)+'</span><span class="total-count"></span>'
			ele.style.fontSize = storeCommon.fontSizeScale + 'em'
			ele.style.lineHeight = storeCommon.fontSizeScale + 'em'
		}

        //오늘 표시
        if(document.querySelector('.date_'+today.format('YYYYMMDD'))) document.querySelector('.date_'+today.format('YYYYMMDD')).classList.add('today')
    }, 1)
}

// td 높이에 따른 최대 아이템 개수 계산
const getMaxItemCount = (dayContentElement) => {
	const cell = dayContentElement.closest('.cell');
	if (!cell) return 5; // 기본값
	
	const cellHeight = cell.offsetHeight;
	const dayHeaderHeight = cell.querySelector('.day_header')?.offsetHeight || 0;
	const dayContentHeight = cellHeight - dayHeaderHeight;
	
	// 더보기 버튼 높이 (대략 28px, 패딩과 폰트 크기 고려)
	const btnMoreHeight = 28;
	
	// 실제 렌더링된 month_item이 있으면 그 높이를 사용, 없으면 추정값 사용
	// 폰트 크기 1rem, 패딩 3px 1px 고려한 추정값
	let itemHeight = 28 * storeCommon.fontSizeScale;
	const firstItem = dayContentElement.querySelector('.month_item');
	if (firstItem) {
		itemHeight = firstItem.offsetHeight;
	}
	
	// 사용 가능한 높이에서 더보기 버튼 높이를 뺀 값
	const availableHeight = dayContentHeight - btnMoreHeight;
	
	// 최대 개수 계산 (최소 3개, 최대 15개)
	const maxCount = Math.max(3, Math.min(15, Math.floor(availableHeight / itemHeight)));
	
	return maxCount;
}

const createItem = (obj, targetElement = null) => {
	let ele = targetElement;
    if (!ele) ele = document.querySelector('.date_'+obj.schedule_date+' .day_content');

	if (!targetElement) {
        // 전체 건수 카운트 및 표시 (헤더 옆)
        if(typeof ele.totalScheduleCount === 'undefined') ele.totalScheduleCount = 0;
        ele.totalScheduleCount++;
        const countSpan = ele.closest('.cell').querySelector('.day_header .total-count');
        if(countSpan) {
            countSpan.innerText = `(${ele.totalScheduleCount})`;
        }

		if(!ele.tempItem) ele.tempItem = []
		
		// td 높이에 따른 최대 개수 계산
		const maxCount = getMaxItemCount(ele);
		const currentItemCount = ele.querySelectorAll('.month_item').length;

		if(currentItemCount >= maxCount) {		
			ele.tempItem.push(obj)
			// 전체 아이템 개수와 숨겨진 개수 계산
			if(!ele.hiddenCount) ele.hiddenCount = 0;
			ele.hiddenCount++;
			const btnMoreText = ele.hiddenCount > 0 ? `${ele.hiddenCount}건 더보기...` : '더보기...';
			let tagItem = `<div class="btn-more">${btnMoreText}</div>`;

			const existingBtn = ele.querySelector('.btn-more');
			if(existingBtn) {
				// 기존 버튼이 있으면 텍스트만 업데이트
				existingBtn.textContent = btnMoreText;
				return;
			}
			if (ele) ele.insertAdjacentHTML('beforeend', tagItem);
			return;
		}
	}

	let departmentName = storeSetting.departmentCate.find(departmentObj => departmentObj.idx==obj.department_idx).name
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

	// let receptionistObj = stringUtil.toIdName(obj.receptionist_id, 'xur_id', storeSetting.receptionistList);
	// let counselorObj = stringUtil.toIdName(obj.counselor_id, 'xur_id', storeSetting.counselorList);
	// let doctorObj = stringUtil.toIdName(obj.doctor_id, 'bdt_license', storeSetting.doctorList);

	// let itemStr = '';
	// obj.item_arr.forEach((item, index) => {
	// 	itemStr += item.item_name + '>' + item.item_detail_name;
	// 	if (obj.item_arr.length - 1 > index) itemStr += ', ';
	// });

	let tagItem = '';

    tagItem = 
		'<div class="month_item" style="\
			font-size: ' + storeCommon.fontSizeScale +'em;\
			line-height: ' + storeCommon.fontSizeScale +'em;\
			background-color: ' + backgroundColor +';\
			color: ' + color +';">\
			<div></div>\
			<div>' + stringUtil.toTime(obj.schedule_time)+ ' (' + departmentName + ')' + reserve_type + obj.name + '/' + stringUtil.toDateCut(obj.birthday) + '/' 
			+ stringUtil.toGender(obj.sex) + ' ' + obj.reserve_memo +'</div>\
			<input type="hidden" name="item" value="' + encodeURI(JSON.stringify(obj)) +'">\
        </div>';

	if (ele) ele.insertAdjacentHTML('beforeend', tagItem);
}

// 더보기 버튼 텍스트 업데이트
const updateMoreButtonText = (dayContentElement) => {
	const btnMore = dayContentElement.querySelector('.btn-more');
	if (!btnMore) return;
	
	const hiddenCount = dayContentElement.hiddenCount || 0;
	const btnMoreText = hiddenCount > 0 ? `${hiddenCount}건 더보기...` : '더보기...';
	btnMore.textContent = btnMoreText;
}

const fnOperationSchedule = () => {
	console.log('fnOperationSchedule');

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

	document.querySelectorAll('.month_item').forEach(item => {
		item.remove();
	})
	
	// tempItem 초기화
	document.querySelectorAll('.day_content').forEach(ele => {
		if (ele.tempItem) ele.tempItem = [];
		ele.hiddenCount = 0;
        ele.totalScheduleCount = 0;
	})
    
    // 카운트 표시 초기화
    document.querySelectorAll('.total-count').forEach(el => el.innerText = '');

	storeOperationSchedule
		.getOperationSchedulePatientList(storeCalendar.now.format('YYYYMM'))
		.then(data => {
			data.forEach(obj => {
				if(tempHeaderArr.findIndex(x => x.idx == obj.department_idx) > -1) {
					createItem(obj);
				}
			});
			
			// 모든 아이템 추가 후 더보기 버튼 텍스트 최종 업데이트
			document.querySelectorAll('.day_content').forEach(ele => {
				if (ele.querySelector('.btn-more')) {
					updateMoreButtonText(ele);
				}
			});
		})
		.catch(error => { })
		.finally(() => { });
};

const fnOperationScheduleRefresh = () => {
	document.querySelectorAll('.month_item').forEach(item => {
		item.remove();
	})

	document.querySelectorAll('.btn-more').forEach(item => {
		item.remove();
	})
	
	// tempItem 초기화
	document.querySelectorAll('.day_content').forEach(ele => {
		if (ele.tempItem) ele.tempItem = [];
		ele.hiddenCount = 0;
        ele.totalScheduleCount = 0;
	})

    // 카운트 표시 초기화
    document.querySelectorAll('.total-count').forEach(el => el.innerText = '');

	storeOperationSchedule
		.getOperationSchedulePatientList(storeCalendar.now.format('YYYYMM'))
		.then(data => {
			data.forEach(obj => {
				createItem(obj);
			});
			
			// 모든 아이템 추가 후 더보기 버튼 텍스트 최종 업데이트
			document.querySelectorAll('.day_content').forEach(ele => {
				if (ele.querySelector('.btn-more')) {
					updateMoreButtonText(ele);
				}
			});
		})
		.catch(error => { })
		.finally(() => { });
};

// 팝업 닫기
const closeMorePopup = () => {
	const popup = document.querySelector('.more-popup-wrap');
	if(popup) popup.style.display = 'none';
}

// 팝업 표시
const fnShowMorePopup = (dayContent) => {
	const popup = document.querySelector('.more-popup-wrap');
	const popupContent = popup.querySelector('.popup-content');
	const popupDate = popup.querySelector('.popup-date');
	
	if(!popup || !popupContent) return;

	// 기존 내용 초기화
	popupContent.innerHTML = '';
	
	// 날짜 표시
    // tempItem이 있으면 첫번째 아이템 날짜 사용
    if(dayContent.tempItem && dayContent.tempItem.length > 0) {
        // toDateAndDay가 없을 수 있으므로 안전하게 toDateCut 사용
        const dateStr = stringUtil.toDateCut(dayContent.tempItem[0].schedule_date); 
        popupDate.textContent = dateStr; 
    }

	// 아이템 렌더링
	if(dayContent.tempItem) {
        // 원본 배열 복사하여 정렬 등 필요시 수행 가능
		dayContent.tempItem.forEach(obj => {
			// 팝업 컨텐츠를 타겟으로 아이템 생성
			if(storeSetting.departmentCate.some(cat => cat.idx == obj.department_idx && storeCommon.memberDepartment.includes(cat.idx))) {
				createItem(obj, popupContent);
			}
		});
	}

	// 팝업 위치 설정 및 표시
	popup.style.display = 'block';
}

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
defineExpose({ init, departmentInit, fnOperationScheduleRefresh });
</script>

<template>
    <div class="schedule-month-wrap">
        <table>
            <!-- Table content remains same -->
            <thead>
                <tr>
                    <th v-for="(day, index) in arrWeek" :key="'th-' + index" v-bind:class="day.day">
                        <TextSpan :message="day.date" />
                    </th>
                </tr>
            </thead>
            <tbody>
                <tr v-for="n in 6" :key="'tr-' + n">
                    <td v-for="(day, index) in arrWeek" :key="'td-' + n + '-' + index">
                        <div class="cell" v-bind:class="day.day">
                            <div class="day_header"></div>
                            <div class="day_content"></div>
                        </div>
                    </td>
                </tr>
            </tbody>
        </table>

        <!-- More Popup -->
        <div class="more-popup-wrap" style="display: none;">
            <div class="popup-header">
                <span class="popup-date"></span>
                <button class="btn-close" @click="closeMorePopup">X</button>
            </div>
            <div class="popup-content"></div>
        </div>
    </div>
</template>

<style>
/*  */
.schedule-month-wrap {
    height: calc(100vh - 180px);
    overflow: hidden;

    position: relative;
    table {
		table-layout: fixed;
		width: 100%;
		height: 100%;
		border-collapse: separate;
		border-spacing: 0;

		border-left: 1px solid #000;

        margin-bottom: 0;

		thead {
            z-index: 1;
			position: sticky;
			background-color: #efefef;
			top: 0;

			tr {
				th {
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
			}

            td {
				vertical-align: top;
                height: calc(100% / 6);
                .cell {
                    min-height: 100%;
                    height: 100%;

                    &.today {
                        .day_header {
							color: #fff;
                        	background-color: #b2b2b2;

							&.total-count {
								color: #fff;
							}
						}
                    }

                    .day {
                        height: 100%;
                        display: flex;
                        flex-direction: column;

                        .day_header {
                            text-align: center;
                            padding: 0 0 1px 0;
                        }

                        .day_content {
                            flex: 1;
                            position: relative;

                            .month_item {
                                padding: 3px 1px;
                                border: 1px solid #ccc;
                                color: #000;
                                background-color: #efefef;
                                overflow: hidden;
                                white-space: nowrap;

								*{
									text-align: left;
									font-size: 1rem;
								}
                            }
                        }

						.btn-more {
							position: absolute;
							bottom: 0;
							width: 100%;
							text-align: right; padding: 2px 8px 2px 8px; font-size: 0.75rem;
							cursor: pointer;
							font-weight: 500;
                            background-color: rgba(255, 255, 255, 0.8);
						}
                    }
                }

				.icon {
					border: 1px solid #000;
					width: 14px;
					vertical-align: middle;
					margin-right: 2px;
				}
            }

            td:first-child {
                .day_header {
                    color: #FF2424;
                }
            }

            td:last-child {
                .day_header {
                    color: #368AFF;
                }
            }
		}
	}
    .more-popup-wrap {
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 300px; /* 구글 캘린더처럼 조금 더 컴팩트하게 */
        max-height: 500px;
        background: #fff;
        /* Material Design Elevation + Border */
        border: 1px solid #666; 
        box-shadow: 0 4px 8px rgba(0,0,0,0.3);
        z-index: 1000;
        border-radius: 8px;
        display: none;
        flex-direction: column;
        padding-top: 8px;

        .popup-header {
            padding: 8px 12px 8px 24px; /* 타이틀 위치 조정 및 상하 패딩 */
            min-height: 30px;
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #fff;
            border-bottom: 1px solid #dadce0; /* 헤더와 컨텐츠 구분선 추가 */
            display: flex; /* flex 중복 제거 가능하지만 안전하게 */
            
            .popup-date {
                /* 구글 캘린더 스타일: 요일 텍스트 */
                color: #70757a;
                font-family: "Google Sans",Roboto,Arial,sans-serif;
                font-size: 14px;
                font-weight: 500;
                line-height: 20px;
                letter-spacing: .25px;
                display: block;
                padding-top: 10px;
                margin-bottom: 5px;
                text-align: center;
                flex-grow: 1; /* 중앙 정렬 유도 */
            }

            .btn-close {
                border: none;
                background: none;
                cursor: pointer;
                color: #5f6368;
                width: 32px;
                height: 32px; /* 원형 버튼 영역 */
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                font-size: 1.2rem;
                line-height: 1;
                margin-left: auto; /* 우측 끝으로 */
                
                &:hover {
                    background-color: rgba(95,99,104,0.08); /* 호버 효과 */
                }
            }
        }

        .popup-content {
            padding: 8px 12px 12px 12px;
            overflow-y: auto;
            max-height: 400px;

            .month_item {
                margin-bottom: 6px; /* 여백 증가 */
                cursor: pointer;
                padding: 6px 8px; /* 패딩 증가 */
                border-radius: 4px;
                border: 1px solid #ddd; /* 약한 배경색일 때 구분을 위한 보더 추가 */
                color: #000;
				background-color: #efefef;
                font-size: 12px;
                font-weight: 500;
                line-height: 1.4;
                
                * {
                    text-align: left;
                    font-size: 12px;
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .icon {
                    width: 14px;
                    height: 14px;
                    vertical-align: middle;
                    margin-right: 4px;
                    border: 1px solid rgba(0,0,0,0.1); /* Optional: subtle border */
                }
            }
        }
    }
}
</style>