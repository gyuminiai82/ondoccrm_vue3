<script setup>
import { ref, onMounted, inject, computed } from 'vue';
import { useRoute } from 'vue-router';
import { commonStore } from '@/stores/common';
import { settingStore } from '@/stores/setting';
import { sendKakaoStore } from '@/stores/sendKakao';
import { sendKakaoBrandStore } from '@/stores/sendKakaoBrand';
import { sendSmsBoilerplateStore } from '@/stores/sendSmsBoilerplate'; // 환자목록 API 공용 사용
import { departmentStore } from '@/stores/department';
import { treatementItemStore } from '@/stores/treatementItem';
import { treatementItemDetailStore } from '@/stores/treatementItemDetail';
import IconSearch from '@/components/icons/IconSearch.vue';
import IconRefresh from '@/components/icons/IconRefresh.vue';
import dayjs from 'dayjs';
import ModalAlert from '@/components/common/ModalAlert.vue';
import ModalConfirm from '@/components/common/ModalConfirm.vue';
import Loading from '@/components/common/Loading.vue';

const util = inject('util');
const stringUtil = inject('stringUtil');

const route = useRoute();

const storeCommon = commonStore();
const storeSetting = settingStore();
const storeSendKakao = sendKakaoStore();
const storeSendKakaoBrand = sendKakaoBrandStore();
const storeSendSmsBoilerplate = sendSmsBoilerplateStore();
const storeDepartment = departmentStore();
const storeTreatementItem = treatementItemStore();
const storeTreatementItemDetail = treatementItemDetailStore();

const loading = ref(false);
const alertMsg = ref('');
const confirmMsg = ref('');

const searchObj = ref({
    ptno: '',
    name: '',
    hpno: '',
    sex: '',
    birthday: '',
    scheduleStartDate: dayjs().subtract(1, 'month').format('YYYY-MM-DD'),
    scheduleEndDate: dayjs().format('YYYY-MM-DD'),
    department_idx: '',
    del_yn: '',
    item_idx: '',
    item_detail_idx: ''
});

const isReservePeriod = ref(true);

const kakaoType = ref('alimtalk'); // alimtalk: 알림톡, brandtalk: 브랜드톡
const brandTemplateList = ref([]); // 브랜드톡 템플릿 목록 저장

const formKakao = ref({
    send_type: 'instant',
    send_date: dayjs().add(1, 'day').format('YYYY-MM-DD'),
    send_hour: '07',
    send_minute: '00',
    template_code: '',
    template_message: '',
    send_number: '',
    code : '' // 브랜드톡 rkb_code 저장용 (알림톡은 '' 유지)
});

// 발송 가능한 시간 계산 (브랜드톡은 08~20시, 알림톡은 전체)
const availableHours = computed(() => {
    let hours = [];
    if (kakaoType.value === 'brandtalk') {
        for (let i = 8; i <= 20; i++) {
            hours.push(String(i).padStart(2, '0'));
        }
    } else {
        for (let i = 0; i <= 23; i++) {
            hours.push(String(i).padStart(2, '0'));
        }
    }
    return hours;
});

const dataLoading = () => {
	try {
		storeSetting.departmentCate.forEach(() => { });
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
	}

	return true;
};


onMounted(() => {
    storeCommon.setPath(route.path.split('/')[1]);
    
    // 환경설정에서 발신번호 세팅
    storeSetting.getSetting().then(obj => {
        if(obj && obj.length > 0) {
            formKakao.value.send_number = obj[0].sms_kakao_send_number;
            formKakao.value.hospitalCode = obj[0].sms_kakao_hospitalCode;
            console.log('카카오 발신번호:', formKakao.value.send_number);
            console.log('카카오 병원코드:', formKakao.value.hospitalCode);
        } 
        if(!formKakao.value.send_number||formKakao.value.send_number === '') {
            alertMsg.value = '환경설정에서 카카오 발신번호가 설정되어 있지 않습니다.';
            return;
        }
        if(!formKakao.value.hospitalCode||formKakao.value.hospitalCode === '') {
            alertMsg.value = '환경설정에서 카카오 병원코드가 설정되어 있지 않습니다.';
            return;
        }
    });
    
    // 카카오 알림톡 템플릿 목록 가져오기
    storeSendKakao.getSendKakaoTemplateList();

    // 카카오 브랜드톡 템플릿 목록 가져오기
    storeSendKakaoBrand.getSelectKakaoBrandList().then(data => {
        brandTemplateList.value = data || [];
    }).catch(() => {
        brandTemplateList.value = [];
    });

    const dataLoadingComplete = () => {
		if (dataLoading()) {
		} else {
			tempCount++;
			if (tempCount > 5) return;
			setTimeout(() => {
				dataLoadingComplete();
			}, 500);
		}
	};

	dataLoadingComplete();

    fnListTreatementItem();
});

//항목(대)
const fnListTreatementItem = () => {
	storeTreatementItem
		.getTreatementItemList()
		.then(data => {
		})
};

const fnClickTreatementItem = (event) => {
	storeTreatementItemDetail
		.getTreatementItemDetailList({treatement_item_idx: event.target.value})
		.then(data => {
		})
};

// 환자 목록 검색
const searchPatient = () => {
    let tempSearchObj = { ...searchObj.value };
    if(!isReservePeriod.value) {
        tempSearchObj.scheduleStartDate = '';
        tempSearchObj.scheduleEndDate = '';
    } else {
        tempSearchObj.scheduleStartDate = tempSearchObj.scheduleStartDate.replaceAll('-', '');
        tempSearchObj.scheduleEndDate = tempSearchObj.scheduleEndDate.replaceAll('-', '');
    }

    loading.value = true;
    storeSendSmsBoilerplate.getSmsPatientList(tempSearchObj).finally(() => {
        loading.value = false;
    });
};

// 템플릿 선택 시 내용 가져오기
const changeTemplate = (e) => {
    const code = e.target.value;
    if(!code) {
        formKakao.value.template_message = '';
        return;
    }
    
    loading.value = true;
    if (kakaoType.value === 'alimtalk') {
        formKakao.value.code = ''; // 알림톡은 빈 값 유지
        storeSendKakao.getSendKakaoTemplateDetail({ templateCode: code }).then(data => {
            formKakao.value.template_message = data.templateContent;
        }).finally(() => {
            loading.value = false;
        });
    } else {
        // 브랜드톡 템플릿 상세 내용 가져오기
            const selectedBrand = brandTemplateList.value.find(item => item.rkb_templateCode == code);
        if (selectedBrand) {
            formKakao.value.code = selectedBrand.rkb_code; // 브랜드톡은 rkb_code 저장
            storeSendKakaoBrand.getSelectKakaoBrandDetail(selectedBrand).then(data => {
                formKakao.value.template_message = data.rkb_contents;
            }).finally(() => {
                loading.value = false;
            });
        } else {
            loading.value = false;
        }
    }
};

// 알림톡 / 브랜드톡 타입 변경 시 초기화
const changeKakaoType = () => {
    formKakao.value.template_code = '';
    formKakao.value.template_message = '';
    formKakao.value.code = ''; // 탭 변경 시 초기화

    // 브랜드톡으로 변경 시, 현재 선택된 시간이 범위(08~20시)를 벗어나면 08시로 자동 보정
    if (kakaoType.value === 'brandtalk') {
        const hour = parseInt(formKakao.value.send_hour, 10);
        if (hour < 8 || hour > 20) {
            formKakao.value.send_hour = '08';
        }
    }
};

// 환자 전체 선택
const checkAllPatient = (e) => {
    const checked = e.target.checked;
    document.querySelectorAll('.check_patient').forEach(el => {
        el.checked = checked;
    });
};

// 카카오 전송 클릭
const sendKakaoConfirm = () => {
    if(!storeSetting.smsKakaoUseYn || storeSetting.smsKakaoUseYn === 'N') {
        alertMsg.value = '환경설정에서 카카오메시지 사용여부를 확인해주세요.';
        return;
    }
    
    if(!formKakao.value.send_number || formKakao.value.send_number === '') {
        alertMsg.value = '환경설정에서 카카오 발신번호가 설정되어 있지 않습니다.';
        return;
    }

    if(!formKakao.value.hospitalCode || formKakao.value.hospitalCode === '') {
        alertMsg.value = '환경설정에서 카카오 병원코드가 설정되어 있지 않습니다.';
        return;
    }

    if(!formKakao.value.template_code) {
        alertMsg.value = '전송할 카카오 템플릿을 선택하세요.';
        return;
    }
    
    const checkedPatients = document.querySelectorAll('.check_patient:checked');
    if(checkedPatients.length === 0) {
        alertMsg.value = '카카오메시지를 전송할 대상 환자를 선택하세요.';
        return;
    }

    let sendTimeStr = formKakao.value.send_type === 'instant' 
        ? '즉시발송' 
        : `예약발송[${formKakao.value.send_date} ${formKakao.value.send_hour}:${formKakao.value.send_minute}]`;
    
    confirmMsg.value = `${checkedPatients.length}건의 카카오메시지(${sendTimeStr})를 전송하시겠습니까?`;
};

// 최종 전송 처리
const executeSendKakao = () => {
    confirmMsg.value = '';
    
    let toPatient = [];
    document.querySelectorAll('.check_patient:checked').forEach(el => {
        let patient = JSON.parse(el.value);
        toPatient.push({
            toHpno: patient.bpt_hpno.replaceAll(/[^0-9]/g, ''),
            toName: patient.bpt_name
        });
    });

    let datetime = '';
    if(formKakao.value.send_type === 'reserve') {
        //datetime = `${formKakao.value.send_date}T${formKakao.value.send_hour}:${formKakao.value.send_minute}:00Z`;
        const localReserveTime = dayjs(`${formKakao.value.send_date} ${formKakao.value.send_hour}:${formKakao.value.send_minute}:00`);
        datetime = localReserveTime.subtract(9, 'hour').format('YYYY-MM-DDTHH:mm:00[Z]');
    }

    const payload = {
        patient: toPatient,
        datetime: datetime,
        message: formKakao.value.template_message,
        templateCode: formKakao.value.template_code,
        kakaoType: kakaoType.value,
        rkb_code : kakaoType.value === 'brandtalk' ? formKakao.value.code : ''
    };
    console.log('카카오 전송 payload:', payload);
    loading.value = true;
    // 공통 SMS/카카오 발송 API 호출 
    // 이건 카카오 알림톡과 브랜드톡만 사용
    
    storeSendKakaoBrand.sendKakaoAlimNBrand(payload).then((data) => {
        console.log(data);
        alertMsg.value = '카카오메시지 전송이 완료되었습니다.';
    }).catch(() => {
        alertMsg.value = '전송 중 오류가 발생했습니다.';
    }).finally(() => {
        loading.value = false;
    });
};
</script>

<template>
    <div class="kakao-page-wrap">
        <section class="left-panel">
            <div class="top-tabs">
                <button class="tab-btn" :class="{ active: kakaoType === 'alimtalk' }" @click="kakaoType = 'alimtalk'; changeKakaoType()">알림톡 사용</button>
                <button class="tab-btn" :class="{ active: kakaoType === 'brandtalk' }" @click="kakaoType = 'brandtalk'; changeKakaoType()">브랜드톡 사용</button>
            </div>

            <div class="phone-preview-box">
                <textarea v-model="formKakao.template_message" disabled placeholder="템플릿을 선택하면 내용이 표시됩니다."></textarea>
                <div class="preview-footer">
                    <span>카카오메시지</span>
                    <span>{{ formKakao.template_message.length }} 자</span>
                </div>
            </div>

            <div class="option-form">
                <div class="form-row">
                    <label>템플릿</label>
                    <select v-model="formKakao.template_code" @change="changeTemplate" :disabled="!formKakao.send_number || !formKakao.hospitalCode">
                        <option value="">선택하세요</option>
                        <template v-if="kakaoType === 'alimtalk'">
                            <option v-for="item in storeSendKakao.sendKakaoTemplateList" :key="item.templateCode" :value="item.templateCode">
                                {{ item.templateName }}
                            </option>
                        </template>
                        <template v-if="kakaoType === 'brandtalk'">
                            <option v-for="item in brandTemplateList" :key="item.rkb_templateCode" :value="item.rkb_templateCode">
                                {{ item.rkb_title }}
                            </option>
                        </template>
                    </select>
                </div>

                <div class="form-row">
                    <label>전송시간</label>
                    <div class="radio-wrap">
                        <label><input type="radio" v-model="formKakao.send_type" value="instant"> 즉시</label>
                        <label><input type="radio" v-model="formKakao.send_type" value="reserve"> 예약</label>
                    </div>
                </div>

                <div class="form-row reserve-time-row" v-if="formKakao.send_type === 'reserve'">
                    <input type="date" v-model="formKakao.send_date">
                    <select v-model="formKakao.send_hour">
                        <option v-for="h in availableHours" :key="h" :value="h">{{ h }}</option>
                    </select> : 
                    <select v-model="formKakao.send_minute">
                        <option value="00">00</option><option value="10">10</option><option value="20">20</option>
                        <option value="30">30</option><option value="40">40</option><option value="50">50</option>
                    </select>
                </div>

                <div class="form-row">
                    <label>발신번호</label>
                    <input type="text" v-model="formKakao.send_number" disabled class="disabled-input">
                </div>
            </div>

            <button class="btn-send-execute" @click="sendKakaoConfirm">카카오 전송</button>
        </section>

        <section class="right-panel">
            <div class="section search-section">
                <h2>검색 조건</h2>
                <form @submit.prevent="searchPatient">
                    <div class="searchCondition">
                        <div class="mb-1 flex">
                            <div>
                                <label for="ptno">차트번호 : <input type="text" id="ptno" v-model="searchObj.ptno" autocomplete="off" /></label>
                                <label for="name">환자명 : <input type="text" id="name" v-model="searchObj.name" autocomplete="off" /></label>
                                <label for="hpno">이동전화 : <input type="text" id="hpno" v-model="searchObj.hpno" autocomplete="off" /></label>
                                성별 :
                                <select v-model="searchObj.sex">
                                    <option value="">전체</option>
                                    <option value="M">남자</option>
                                    <option value="F">여자</option>
                                </select>
                            </div>
                            <div>
                                <label for="reservePeriod" style="margin-right: 0;">
                                    <input type="checkbox" id="reservePeriod" v-model="isReservePeriod" />
                                    예약기간 설정
                                </label>
                            </div>
                        </div>

                        <div class="row-margin" v-if="isReservePeriod">
                            예약기간 :
                            <input type="date" v-model="searchObj.scheduleStartDate" /> ~
                            <input type="date" v-model="searchObj.scheduleEndDate" />

                            &nbsp;&nbsp; 예약부서 :
                            <select v-model="searchObj.department_idx">
                                <option value="">전체</option>
                                <option v-for="department in storeSetting.departmentCate" :key="department.idx" :value="department.idx">
                                    {{ department.name }}
                                </option>
                            </select>

                            &nbsp;&nbsp; 예약삭제여부 :
                            <select v-model="searchObj.del_yn">
                                <option value="">전체</option>
                                <option value="N">삭제안함</option>
                                <option value="Y">삭제함</option>
                            </select>
                        </div>

                        <div class="row-margin" v-if="isReservePeriod">
                            진료항목 :
                            <select name="item_idx" v-model="searchObj.item_idx" v-on:change="fnClickTreatementItem">
                                <option value="">전체</option>
                                <option v-for="item in storeTreatementItem.treatementItemData" :key="item.treatement_item_idx" :value="item.treatement_item_idx">{{ item.name }}</option>
                            </select>
                            &nbsp;
                            <select v-model="searchObj.item_detail_idx">
                                <option value="">전체</option>
                                <option v-for="item in storeTreatementItemDetail.treatementItemDetailData" :key="item.treatement_item_detail_idx" :value="item.treatement_item_detail_idx">{{ item.name }}</option>
                            </select>
                        </div>
                    </div>
                    
                    <div class="btn-wrap">
                        <button type="submit" class="btn"><IconSearch /> 검색</button>
                        <button type="button" class="btn" onclick="window.location.reload()">
                            <IconRefresh /> 초기화
                        </button>
                    </div>
                </form>
            </div>

            <div class="table-wrap">
                <table class="table table-bordered">
                    <thead>
                        <tr>
                            <th style="width: 50px;"><input type="checkbox" checked @click="checkAllPatient"></th>
                            <th>차트번호</th>
                            <th>환자명</th>
                            <th>생년월일</th>
                            <th>이동전화</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="(patient, index) in storeSendSmsBoilerplate.smsPatientList" :key="index">
                            <td class="center"><input type="checkbox" checked :value="JSON.stringify(patient)" class="check_patient"></td>
                            <td class="center">{{ patient.bpt_ptno }}</td>
                            <td class="center">{{ patient.bpt_name }}</td>
                            <td class="center">{{ stringUtil.toDate(patient.bpt_birth) }}</td>
                            <td class="center">{{ patient.bpt_hpno }}</td>
                        </tr>
                        <tr v-if="!storeSendSmsBoilerplate.smsPatientList || storeSendSmsBoilerplate.smsPatientList.length === 0">
                            <td colspan="5" class="center empty-row">조회된 환자 내역이 없습니다.</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        </section>

        <ModalAlert v-if="alertMsg" dynamicId="modalAlert" :msg="alertMsg" @modalClose="alertMsg = ''" />
        <ModalConfirm v-if="confirmMsg" dynamicId="modalConfirm" :msg="confirmMsg" @modalClose="confirmMsg = ''" @exYes="executeSendKakao" />
        <Loading v-if="loading" />
    </div>
</template>

<style scoped>
/* ================= 전체 2단 레이아웃 컨테이너 ================= */
.kakao-page-wrap {
    display: flex;
    gap: 20px;
    padding: 20px;
    min-height: 800px;
    background-color: #f5f6fa; /* 배경색 살짝 추가 */
}

/* ================= 좌측 패널 스타일 ================= */
.left-panel {
    width: 300px; /* 좌측 고정 너비 */
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
    gap: 15px;
}

/* 탭 버튼 */
.top-tabs {
    display: flex;
    gap: 5px;
}
.tab-btn {
    flex: 1;
    padding: 10px 0;
    border: 1px solid #ccc;
    background-color: #fff;
    cursor: pointer;
    font-weight: bold;
    border-radius: 4px;
}
.tab-btn.active {
    background-color: #4CAF50; /* 카카오 테마색 (원하시는 색으로 변경 가능) */
    color: #fff;
    border-color: #4CAF50;
}

/* 핸드폰 모양 미리보기 */
.phone-preview-box {
    border: 15px solid #0099cc; /* 이미지의 두꺼운 파란 테두리 느낌 */
    border-radius: 15px;
    background: #fff;
    display: flex;
    flex-direction: column;
    height: 350px;
    overflow: hidden;
}
.phone-preview-box textarea {
    flex: 1;
    border: none;
    resize: none;
    padding: 15px;
    font-size: 14px;
    outline: none;
    line-height: 1.5;
    background: #fff;
}
.preview-footer {
    display: flex;
    justify-content: space-between;
    padding: 8px 15px;
    background: #f0f0f0;
    font-size: 12px;
    color: #555;
    border-top: 1px solid #ddd;
}

/* 옵션 폼 영역 */
.option-form {
    display: flex;
    flex-direction: column;
    gap: 10px;
}
.form-row {
    display: flex;
    align-items: center;
    gap: 10px;
}
.form-row label {
    width: 65px; /* 라벨 너비 여유 있게 */
    flex-shrink: 0; /* 라벨이 찌그러지지 않게 방지 */
    white-space: nowrap; /* 글자 세로 줄바꿈 방지 */
    font-size: 13px;
    font-weight: bold;
    text-align: right;
    color: #333;
}
.form-row select, .form-row input[type="text"] {
    flex: 1;
    width: 0; /* 부모 크기 안에서만 커지도록 제한 */
    padding: 6px;
    border: 1px solid #ccc;
    border-radius: 3px;
    font-size: 13px;
    text-overflow: ellipsis;
}
.radio-wrap {
    display: flex;
    gap: 10px;
    font-size: 13px;
}
.reserve-time-row {
    padding-left: 75px; /* 라벨 너비(65) + 갭(10) */
}
.reserve-time-row input[type="date"] {
    width: 110px;
    padding: 4px;
    font-size: 12px;
}
.reserve-time-row select {
    width: 50px;
    padding: 4px;
}
.disabled-input {
    background-color: #eee;
    color: #666;
}

/* 전송 버튼 */
.btn-send-execute {
    background-color: #3f51b5; /* 파란색 큰 버튼 */
    color: white;
    font-size: 18px;
    font-weight: bold;
    padding: 15px;
    border: none;
    border-radius: 5px;
    cursor: pointer;
    margin-top: 10px;
    transition: background-color 0.2s;
}
.btn-send-execute:hover {
    background-color: #303f9f;
}

/* ================= 우측 패널 스타일 ================= */
.right-panel {
    flex: 1; /* 우측 영역 나머지 전부 차지 */
    display: flex;
    flex-direction: column;
    gap: 15px;
    background: #fff;
    padding: 20px;
    border-radius: 8px;
    box-shadow: 0 2px 5px rgba(0,0,0,0.05);
}

/* ================= 우측 패널: 검색 조건 박스 (원본 스타일) ================= */
.search-section {
    box-shadow: 2px 2px 8px rgba(0, 0, 0, 0.08); /* 세련된 그림자 */
    margin-top: 15px;
    margin-bottom: 20px;
    position: relative;
    padding: 20px 15px 15px 15px;
    border: 1px solid #ccc;
    border-radius: 5px;
    background-color: #fff;
    font-size: 13px;
    color: #333;
}
.search-section h2 {
    position: absolute;
    top: -10px;
    left: 15px;
    padding: 0 5px;
    font-size: 14px;
    font-weight: bold;
    color: #777;
    background-color: #fff;
    margin: 0;
}

/* 검색조건 내부 레이아웃 및 간격 */
.searchCondition label {
    margin-right: 15px;
}
.searchCondition .flex {
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.searchCondition .row-margin {
    margin-top: 12px;
}

/* 검색조건 입력 필드 사이즈 고정 */
.searchCondition input[type='text'],
.searchCondition input[type='date'],
.searchCondition select {
    height: 28px;
    padding: 0 5px;
    border: 1px solid #ccc;
    border-radius: 3px;
    font-size: 13px;
    vertical-align: middle;
}
#ptno { width: 70px; }
#name { width: 90px; }
#hpno { width: 100px; }

/* 검색조건 하단 버튼 영역 */
.search-section .btn-wrap {
    display: flex;
    width: 100%;
    justify-content: flex-end;
    align-items: center;
    margin-top: 10px;
    gap: 6px;
}
.search-section .btn-wrap .btn {
    display: flex;
    align-items: center;
    height: 32px;
    padding: 0 15px;
    border: 1px solid #999;
    background-color: #fff;
    border-radius: 4px;
    cursor: pointer;
    font-size: 13px;
}
.search-section .btn-wrap .btn:hover {
    background-color: #f1f3f5;
}

/* ================= 우측 패널: 테이블 영역 ================= */
.table-wrap {
    overflow-y: auto;
    border: 1px solid #eee;
}
.table {
    width: 100%;
    border-collapse: collapse;
    font-size: 13px;
}
.table th, .table td {
    border: 1px solid #ddd;
    padding: 10px;
    vertical-align: middle;
}
.table th {
    background-color: #f1f3f5;
    font-weight: bold;
    text-align: center;
}
.table td.center {
    text-align: center;
}
.empty-row {
    padding: 30px !important;
    color: #888;
}
</style>