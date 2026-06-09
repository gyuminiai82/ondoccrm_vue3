<script setup>
import { ref, inject, watch, onMounted, computed } from 'vue';
import { sendKakaoBrandStore } from '@/stores/sendKakaoBrand';
import { sendKakaoStore } from '@/stores/sendKakao';

const storeSendKakaoBrand = sendKakaoBrandStore();
const storeSendKakao = sendKakaoStore();
const emit = defineEmits(['apiComplete', 'modalClose', 'alertMessage']);

const form = ref({
    rkb_code: null,
    action: '',
    rkb_title: '',
    rkb_group: '9',
    rkb_contents: '',
    rkb_templateCode: '',
    rkb_word : '',
    rkb_type : 'U_FT',
    rkb_add_title: '',
    rkb_add_contents: '',
    rkb_btn_title1: '',
    rkb_btn_url1: '',
    rkb_btn_title2: '',
    rkb_btn_url2: '',
    rkb_btn_title3: '',
    rkb_btn_url3: '',
    rkb_btn_title4: '',
    rkb_btn_url4: '',
    rkb_btn_title5: '',
    rkb_btn_url5: '',
    rkb_img_url: '',
    rkb_img_link: '',
    rkb_channel: 'N',
    rkb_use: 'Y',
    rkb_sw: 'S5'
});
const loading = ref(false);
const useButton = ref(false);
const useImage = ref(false);
const refTemplateMessage = ref();
const refTitle = ref();
const currentFocus = ref('contents');
const buttonCount = ref(1);

const brandList = ref([]);
const brandDetail = ref();

// 2. 그룹 이름을 매핑할 객체 생성 (select 박스의 option과 동일하게)
const groupNames = {
    '1': '인포',
    '2': '월별인사',
    '3': '케어',
    '4': '시술 후 주의사항',
    '5': '기타',
    '9': '미분류'
};

// 3. brandList를 rkb_group에 따라 묶고 번호순 정렬하는 computed 속성
const groupedBrandList = computed(() => {
    const groupsMap = {};
    if (!brandList.value || brandList.value.length === 0) return [];

    brandList.value.forEach(item => {
        // 그룹 코드가 없으면 기본값 '9'(미분류)로 처리
        const groupCode = item.rkb_group || '9'; 
        const groupName = groupNames[groupCode] || '미분류';

        // 해당 그룹이 처음 등장하면 맵에 객체 형태로 생성
        if (!groupsMap[groupCode]) {
            groupsMap[groupCode] = {
                groupCode: parseInt(groupCode), // 정렬을 위해 숫자로 변환
                groupName: groupName,
                items: []
            };
        }
        // 그룹 배열에 아이템 추가
        groupsMap[groupCode].items.push(item);
    });

    // 객체(Map) 형태를 배열(Array)로 변환한 뒤, groupCode 번호순으로 오름차순 정렬
    const sortedArray = Object.values(groupsMap).sort((a, b) => a.groupCode - b.groupCode);
    
    return sortedArray;
});

// 👇 1. 폴더 열림/닫힘 상태를 저장하는 반응형 객체 추가 (기본값은 모두 닫힘 상태)
const openGroups = ref({});

// 👇 2. 아코디언 방식으로 동작하도록 함수 수정
const toggleGroup = (groupName) => {
    // 1. 현재 클릭한 그룹이 열려있는지 닫혀있는지 상태를 먼저 기억합니다.
    const isCurrentlyOpen = openGroups.value[groupName];

    // 2. 일단 모든 그룹의 열림 상태를 false(닫힘)로 초기화합니다.
    for (const key in openGroups.value) {
        openGroups.value[key] = false;
    }

    // 3. 만약 클릭했던 그룹이 원래 닫혀있던 상태였다면 열어줍니다.
    // (원래 열려있었다면 위 2번 과정에서 닫힌 채로 유지됩니다.)
    if (!isCurrentlyOpen) {
        openGroups.value[groupName] = true;
    }
};

onMounted(() => {
    fnSelectKakaoBrandList();
});

const reservedWords = [
    { name: '이름', value: '#{이름}' },
    { name: '예약일시', value: '#{예약일시}' },
    { name: '예약일', value: '#{예약일}' },
    { name: '예약시', value: '#{예약시}' },
    { name: '예약요일', value: '#{예약요일}' },
];

// 2. watch 추가: 버튼 개수를 줄일 때, 보이지 않게 된 버튼의 데이터 지우기
watch(buttonCount, (newVal, oldVal) => {
    // 현재 채널버튼 사용 여부에 따라 최대 버튼 개수(4 또는 5)를 결정합니다.
    const maxBtn = form.value.rkb_channel === 'Y' ? 4 : 5;

    // 강제로 1~maxBtn 사이로 고정
    if (newVal > maxBtn) {
        buttonCount.value = maxBtn;
        return; // 값을 강제로 바꿨으므로 여기서 중단 (무한루프 방지)
    }
    if (newVal < 1) {
        buttonCount.value = 1;
        return;
    }

    // 숫자가 줄어들었다면, 안 보이게 된 버튼의 데이터를 초기화합니다.
    if (newVal < oldVal) {
        for (let i = newVal + 1; i <= 5; i++) {
            form.value[`rkb_btn_title${i}`] = '';
            form.value[`rkb_btn_url${i}`] = '';
        }
    }
});
// 👇 2. 채널버튼(rkb_channel) 상태 감시용 watch 추가
watch(() => form.value.rkb_channel, (newVal) => {
    // 채널버튼을 '사용(Y)'으로 변경했는데, 현재 일반 버튼이 5개라면?
    if (newVal === 'Y' && buttonCount.value > 4) {
        // 버튼 개수를 4개로 줄입니다.
        // 💡 이 순간 바로 위에 있는 buttonCount watch가 자동으로 실행되면서 5번 버튼 데이터를 지워줍니다!
        buttonCount.value = 4;
        
        // 사용자에게 5번째 버튼이 지워졌음을 안내 (필요 없으면 주석 처리하셔도 됩니다)
        alert('채널버튼 사용 시 일반 버튼은 최대 4개까지만 가능하여 5번째 버튼이 삭제되었습니다.');
    }
});

watch(useImage, (newVal) => {
    if (!newVal) {
        form.value.rkb_type = 'U_FT';
        form.value.rkb_img_url = '';
        form.value.rkb_img_link = '';
    } else {
        form.value.rkb_type = 'U_FI';
    }
});

const fnSelectKakaoBrandList = () => {
    loading.value = true;
    storeSendKakaoBrand
        .getSelectKakaoBrandList()
        .then(data => {
            // data가 null이거나 undefined면 빈 배열([])을 넣도록 보장합니다.
            brandList.value = data || [];
            //console.log('카카오 브랜드 템플릿 리스트:', data);
        })
        .catch(error => {
            emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
        })
        .finally(() => {
            loading.value = false;
        });
};


const fnSelectKakaoBrandDetail = (item) => {
    loading.value = true;
    // 👇 핵심: return을 붙여서 밖에서 기다릴 수 있게 해줍니다.
    return storeSendKakaoBrand
        .getSelectKakaoBrandDetail(item)
        .then(data => {
            brandDetail.value = data;
            console.log('카카오 브랜드 템플릿 디테일:', data);
            return data;
        })
        .catch(error => {
            emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
        })
        .finally(() => {
            loading.value = false;
        });
};

const init = (data) => {
    // Reset form then apply data
    form.value = {
        rkb_code: null,
        action: form.value.action, // Keep action
        rkb_title: '',
        rkb_group: '9',
        rkb_contents: '',
        rkb_templateCode: '',
        rkb_word : '',
        rkb_type : 'U_FT',
        rkb_add_title: '',
        rkb_add_contents: '',  
        rkb_btn_title1: '',
        rkb_btn_url1: '',
        rkb_btn_title2: '',
        rkb_btn_url2: '',
        rkb_btn_title3: '',
        rkb_btn_url3: '',
        rkb_btn_title4: '',
        rkb_btn_url4: '',
        rkb_btn_title5: '',
        rkb_btn_url5: '',
        rkb_img_url: '',
        rkb_img_link: '',
        rkb_channel: 'N',
        rkb_use: 'Y',
        rkb_sw: 'S5'
    };
    form.value = { ...form.value, ...data };
    if (!form.value.rkb_word) form.value.rkb_word = '';
    useButton.value = !!(
        form.value.rkb_btn_title1 || form.value.rkb_btn_url1 ||
        form.value.rkb_btn_title2 || form.value.rkb_btn_url2 ||
        form.value.rkb_btn_title3 || form.value.rkb_btn_url3 ||
        form.value.rkb_btn_title4 || form.value.rkb_btn_url4 ||
        form.value.rkb_btn_title5 || form.value.rkb_btn_url5
    );
    // 버튼을 사용 중이라면 5번부터 역순으로 검사해서 가장 큰 번호를 찾음
    if (useButton.value) {
        let count = 1;
        for (let i = 5; i >= 1; i--) {
            if (form.value[`rkb_btn_title${i}`] || form.value[`rkb_btn_url${i}`]) {
                count = i;
                break;
            }
        }
        buttonCount.value = count;
    } else {
        buttonCount.value = 1; // 기본값
    }

    useImage.value = !!(form.value.rkb_img_url || form.value.rkb_img_link);
};

const initFormAction = (data) => {
    form.value.action = data.action;
};

const fnSubmit = () => {
    loading.value = true;
    if (!useButton.value) {
        for (let i = 1; i <= 5; i++) {
            form.value[`rkb_btn_title${i}`] = '';
            form.value[`rkb_btn_url${i}`] = '';
        }
    } else {
        // 버튼을 쓰더라도 현재 개수(buttonCount) 설정보다 큰 번호는 비움
        for (let i = buttonCount.value + 1; i <= 5; i++) {
            form.value[`rkb_btn_title${i}`] = '';
            form.value[`rkb_btn_url${i}`] = '';
        }
    }
    if (!useImage.value) {
        form.value.rkb_img_url = '';
        form.value.rkb_img_link = '';
    }

    // 실제 사용된 예약어 체크하여 rkb_word 갱신
    let realUsedWords = [];
    reservedWords.forEach(word => {
        if ((form.value.rkb_title && form.value.rkb_title.includes(word.value)) || 
            (form.value.rkb_contents && form.value.rkb_contents.includes(word.value))) {
            realUsedWords.push(word.name);
        }
    });
    form.value.rkb_word = realUsedWords.join(',');

    if (!form.value.rkb_code) {
        form.value.rkb_code = null;
    }

    const payload = { ...form.value };

    // NOTE: Assuming these methods exist in your store for brand kakao messages
    
    let apiCall = payload.rkb_code
        ? storeSendKakaoBrand.updateSendKakaoBrand(payload)
        : storeSendKakaoBrand.insertSendKakaoBrand(payload);

    apiCall.then(data => {
         console.log(data);
         // status가 200(수정 성공)이거나 201(생성 성공)일 때
        if (data.status == '200' || data.status == '201') {

             // 기존 emit 유지
            if (data.status == '200') {
                emit('apiComplete');
            } else if (data.status == '201') {
                emit('템플릿 생성완료');
             }

            // 사용자에게 성공 여부 알림 (선택 사항)
            alert('정상적으로 저장되었습니다.');

        // 1. 입력칸 모두 클리어 (초기 상태로 되돌림)
        form.value = {
            rkb_code: null,
            action: '',
            rkb_title: '',
            rkb_group: '9',
            rkb_contents: '',
            rkb_templateCode: '',
            rkb_word : '',
            rkb_type : 'U_FT',
            rkb_add_title: '',
            rkb_add_contents: '',
            rkb_btn_title1: '', rkb_btn_url1: '',
            rkb_btn_title2: '', rkb_btn_url2: '',
            rkb_btn_title3: '', rkb_btn_url3: '',
            rkb_btn_title4: '', rkb_btn_url4: '',
            rkb_btn_title5: '', rkb_btn_url5: '',
            rkb_img_url: '',
            rkb_img_link: '',
            rkb_channel: 'N',
            rkb_use: 'Y',
            rkb_sw: 'S5'
            };
        useButton.value = false;
        useImage.value = false;
        buttonCount.value = 1; // 스핀박스 숫자도 1로 초기화

        // 2. 브랜드 템플릿 목록 새로고침
        fnSelectKakaoBrandList();

        } else {
        emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
        }
    }).catch(error => {
        console.log(error);
        emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
    }).finally(() => {
        loading.value = false;
    });
};

const fnClose = () => {
    form.value = {
        rkb_code: null,
        action: '',
        rkb_title: '',
        rkb_group: '9',
        rkb_contents: '',
        rkb_templateCode: '',
        rkb_word : '',
        rkb_type : 'U_FT',
        rkb_add_title: '',
        rkb_add_contents: '',
        rkb_btn_title1: '',
        rkb_btn_url1: '',
        rkb_btn_title2: '',
        rkb_btn_url2: '',
        rkb_btn_title3: '',
        rkb_btn_url3: '',
        rkb_btn_title4: '',
        rkb_btn_url4: '',
        rkb_btn_title5: '',
        rkb_btn_url5: '',
        rkb_img_url: '',
        rkb_img_link: '',
        rkb_channel: 'N',
        rkb_use: 'Y',
        rkb_sw: 'S5'
    };
    useButton.value = false;
    useImage.value = false;
    emit('modalClose');
};

const fnInsertReservedWord = (item) => {
    let targetRef = null;
    let targetField = '';

    // 현재 포커스된 필드 확인
    if (currentFocus.value === 'title') {
        targetRef = refTitle.value;
        targetField = 'rkb_title';
    } else {
        targetRef = refTemplateMessage.value;
        targetField = 'rkb_contents';
    }

    // ref가 정상적으로 연결되어 있는지 확인
    if (!targetRef) {
        // 만약 포커스된 곳이 없다면 기본적으로 contents(본문)에 할당
        targetRef = refTemplateMessage.value;
        targetField = 'rkb_contents';
        if (!targetRef) return; 
    }

    const start = targetRef.selectionStart || 0;
    const end = targetRef.selectionEnd || 0;
    const text = form.value[targetField] || '';
    const word = item.value;

    // 텍스트 삽입
    form.value[targetField] = text.substring(0, start) + word + text.substring(end);
    
    // 예약어 목록 업데이트 (기존 로직 유지)
    let currentWords = form.value.rkb_word ? form.value.rkb_word.split(',').filter(v => v) : [];
    if (!currentWords.includes(item.name)) {
        currentWords.push(item.name);
        form.value.rkb_word = currentWords.join(',');
    }

    // 커서 위치 재설정 (핵심: nextTick 또는 setTimeout)
    setTimeout(() => {
        targetRef.focus();
        const newPos = start + word.length;
        targetRef.setSelectionRange(newPos, newPos);
    }, 0);
};

const fnSelectBrand = async (item) => {
    if(confirm('선택한 브랜드 템플릿 내용을 적용하시겠습니까?')) {
        //api에서 불러오게끔 변경
        // 👇 핵심: await로 API 통신이 끝날 때까지 기다린 후 데이터를 data 변수에 담습니다.
        const data = await fnSelectKakaoBrandDetail(item);
        
        // 만약 에러가 나서 데이터가 없다면 여기서 중단
        if(!data) return; 

        // 👇 brandDetail 대신 방금 받은 data에서 바로 꺼내서 씁니다!
        form.value.rkb_code = data.rkb_code;
        form.value.rkb_contents = data.rkb_contents;
        form.value.rkb_title = data.rkb_title;
        form.value.rkb_group = data.rkb_group;
        form.value.rkb_templateCode = data.rkb_templateCode;
        form.value.rkb_word = data.rkb_word;
        form.value.rkb_type = data.rkb_type;
        form.value.rkb_add_title = data.rkb_add_title;
        form.value.rkb_add_contents = data.rkb_add_contents;
        form.value.rkb_btn_title1 = data.rkb_btn_title1;
        form.value.rkb_btn_url1 = data.rkb_btn_url1;
        form.value.rkb_btn_title2 = data.rkb_btn_title2;
        form.value.rkb_btn_url2 = data.rkb_btn_url2;
        form.value.rkb_btn_title3 = data.rkb_btn_title3;
        form.value.rkb_btn_url3 = data.rkb_btn_url3;
        form.value.rkb_btn_title4 = data.rkb_btn_title4;
        form.value.rkb_btn_url4 = data.rkb_btn_url4;
        form.value.rkb_btn_title5 = data.rkb_btn_title5;
        form.value.rkb_btn_url5 = data.rkb_btn_url5;
        form.value.rkb_img_url = data.rkb_img_url;
        form.value.rkb_img_link = data.rkb_img_link;
        form.value.rkb_channel = data.rkb_channel;
        form.value.rkb_use = data.rkb_use;
        form.value.rkb_sw = data.rkb_sw;

        // 2. 이미지 사용 여부 자동 체크 (item 대신 data 사용)
        useImage.value = !!(data.rkb_img_url || data.rkb_img_link);

        // 3. 버튼 사용 여부 및 개수 자동 계산
        let count = 0;
        // 5번부터 역순으로 검사해서 값이 있는 가장 높은 번호를 찾습니다.
        for (let i = 5; i >= 1; i--) {
            if (data[`rkb_btn_title${i}`] || data[`rkb_btn_url${i}`]) {
                count = i;
                break;
            }
        }

        // 찾은 버튼 개수를 바탕으로 UI 상태 업데이트
        if (count > 0) {
            useButton.value = true;
            buttonCount.value = count;
        } else {
            useButton.value = false;
            buttonCount.value = 1; // 버튼이 없더라도 스핀박스 기본값은 1로 세팅
        }

        //로컬 DB에서 불러오기
        /*
        form.value.rkb_contents = item.rkb_contents;
        form.value.rkb_title = item.rkb_title;
        form.value.rkb_group = item.rkb_group;
        form.value.rkb_templateCode = item.rkb_templateCode;
        form.value.rkb_word = item.rkb_word;
        form.value.rkb_type = item.rkb_type;
        form.value.rkb_add_title = item.rkb_add_title;
        form.value.rkb_add_contents = item.rkb_add_contents;
        form.value.rkb_btn_title1 = item.rkb_btn_title1;
        form.value.rkb_btn_url1 = item.rkb_btn_url1;
        form.value.rkb_btn_title2 = item.rkb_btn_title2;
        form.value.rkb_btn_url2 = item.rkb_btn_url2;
        form.value.rkb_btn_title3 = item.rkb_btn_title3;
        form.value.rkb_btn_url3 = item.rkb_btn_url3;
        form.value.rkb_btn_title4 = item.rkb_btn_title4;
        form.value.rkb_btn_url4 = item.rkb_btn_url4;
        form.value.rkb_btn_title5 = item.rkb_btn_title5;
        form.value.rkb_btn_url5 = item.rkb_btn_url5;
        form.value.rkb_img_url = item.rkb_img_url;
        form.value.rkb_img_link = item.rkb_img_link;
        form.value.rkb_channel = item.rkb_channel;
        form.value.rkb_use = item.rkb_use;
        form.value.rkb_sw = item.rkb_sw;
        
        // 2. 이미지 사용 여부 자동 체크
        useImage.value = !!(item.rkb_img_url || item.rkb_img_link);

        // 3. 버튼 사용 여부 및 개수 자동 계산
        let count = 0;
        // 5번부터 역순으로 검사해서 값이 있는 가장 높은 번호를 찾습니다.
        for (let i = 5; i >= 1; i--) {
            if (item[`rkb_btn_title${i}`] || item[`rkb_btn_url${i}`]) {
                count = i;
                break;
            }
        }

        // 찾은 버튼 개수를 바탕으로 UI 상태 업데이트
        if (count > 0) {
            useButton.value = true;
            buttonCount.value = count;
        } else {
            useButton.value = false;
            buttonCount.value = 1; // 버튼이 없더라도 스핀박스 기본값은 1로 세팅
        }
            */
    }
};

defineExpose({ init, initFormAction });
</script>

<template>
    <div class="setting-kakao-brand-form">
        <div class="form-header">
                <h3>카카오 브랜드톡 추가</h3>
        </div>
        <div class="form-body">
                <form @submit.prevent="fnSubmit">
                    <input type="hidden" v-model="form.rkb_type" />
                    <input type="hidden" v-model="form.rkb_code" />
                    <div class="form-layout">
                        <div class="form-column wide">
                            <h4>기본 설정</h4>
                    <div class="form-group">
                        <label>템플릿 제목</label>
                        <input type="text" ref="refTitle" v-model="form.rkb_title" @focus="currentFocus = 'title'" placeholder="예: 예약완료 안내" />
                    </div>
                    <div class="form-group">
                        <label>템플릿 내용</label>
                        <textarea ref="refTemplateMessage" v-model="form.rkb_contents" @focus="currentFocus = 'contents'" rows="5" placeholder="예: #{이름}님, #{예약일} #{예약시}에 예약이 완료되었습니다."></textarea>
                    </div>
                    <div class="form-group">
                        <label>옵션</label>
                        <div style="display: flex; gap: 20px;">
                            <label style="display: flex; align-items: center; font-weight: normal; gap: 8px;">
                                <input type="checkbox" v-model="useButton" style="width: auto; margin: 0;"> 
                                <input type="number" v-model.number="buttonCount" min="1" :max="form.rkb_channel === 'Y' ? 4 : 5" style="width: 50px; padding: 4px; text-align: center;" :disabled="!useButton">
                                버튼 사용
                            </label>
                            <label style="display: flex; align-items: center; font-weight: normal;">
                                <input type="checkbox" v-model="useImage" style="width: auto; margin-right: 5px;"> 이미지 사용
                            </label>
                        </div>
                    </div>
                    <template v-if="useButton">
                        <div v-for="n in buttonCount" :key="n" class="button-set">
                            <div class="button-title">버튼 {{ n }}</div>
                            
                            <div class="form-group">
                                <label>제목</label>
                                <input type="text" v-model="form[`rkb_btn_title${n}`]" :placeholder="'예: 버튼 ' + n + ' 제목'" />
                            </div>
                            
                            <div class="form-group">
                                <label>URL</label>
                                <input type="text" v-model="form[`rkb_btn_url${n}`]" placeholder="https://example.com" />
                            </div>
                        </div>
                    </template>
                    <template v-if="useImage">
                        <div class="image-set">
                            <div class="set-title">이미지 첨부</div>
                            
                            <div class="form-group">
                                <label>URL</label> <input type="text" v-model="form.rkb_img_url" placeholder="https://example.com/image.png" />
                            </div>
                            
                            <div class="form-group">
                                <label>링크</label> <input type="text" v-model="form.rkb_img_link" placeholder="https://example.com" />
                            </div>
                        </div>
                    </template>                  
                    <div class="form-group">
                        <div style="display: flex; gap: 20px;">
                            <div>
                                <label>사용여부</label>
                                <select v-model="form.rkb_use" style="width: 150px;">
                                    <option value="Y">사용</option>
                                    <option value="N">미사용</option>
                                </select>
                            </div>
                            <div>
                                <label>채널버튼 사용여부</label>
                                <select v-model="form.rkb_channel" style="width: 150px;">
                                    <option value="Y">사용</option>
                                    <option value="N">미사용</option>
                                </select>
                            </div>
                            <div>
                                <label>카테고리</label>
                                <select v-model="form.rkb_group" style="width: 150px;">
                                    <option value="9">미분류</option>
                                    <option value="1">인포</option>
                                    <option value="2">월별인사</option>
                                    <option value="3">케어</option>
                                    <option value="4">시술 후 주의사항</option>
                                    <option value="5">기타</option>
                                </select>
                            </div>
                        </div>
                    </div>
                        </div>
                        <div class="form-column narrow">
                            <h4>브랜드템플릿 선택</h4>
                            <div class="template-list-wrap">
                                <div class="template-item" v-if="!brandList || brandList.length === 0">등록된 템플릿이 없습니다.</div>
                                
                                <template v-else>
                                    <div v-for="group in groupedBrandList" :key="group.groupCode" class="group-wrap">
                                        
                                        <div class="group-title" @click="toggleGroup(group.groupName)">
                                            <span>{{ openGroups[group.groupName] ? '📂' : '📁' }} {{ group.groupName }}</span>
                                            <span class="toggle-arrow">{{ openGroups[group.groupName] ? '▲' : '▼' }}</span>
                                        </div>
                                        
                                        <div class="group-items" v-show="openGroups[group.groupName]">
                                            <div class="template-item" v-for="(item, idx) in group.items" :key="idx" @click="fnSelectBrand(item)">
                                                ㄴ {{ item.rkb_title }}
                                            </div>
                                        </div>
                                        
                                    </div>
                                </template>
                            </div>
                        </div>
                        <div class="form-column narrow">
                            <h4>추가 설정</h4>
                            <div class="form-group">
                                <label>예약어 (클릭시 본문에 삽입됩니다)</label>
                                <div class="reserved-word-wrap">
                                    <button type="button" v-for="word in reservedWords" :key="word.name" @click="fnInsertReservedWord(word)">{{ word.name }}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                <div class="btn-wrap">
                        <button type="button" @click="fnClose">취소</button>
                    <button type="submit" :disabled="loading" class="save">{{ loading ? '저장중...' : (form.rkb_code ? '수정' : '저장') }}</button>
                    </div>
                </form>
            </div>
    </div>

</template>

<style scoped>
.setting-kakao-brand-form {
    width: 100%;
    padding: 20px;
    border: 1px solid #ccc;
    border-radius: 5px;
    background: #fff;
    margin-top: 30px;
}
.form-layout {
    display: flex;
    gap: 20px;
}
.form-column {
    flex: 1;
}
.form-column.wide {
    flex: 2;
}
.form-column.narrow {
    flex: 1;
}
.form-header {
    border-bottom: 1px solid #eee;
    margin-bottom: 20px;
    padding-bottom: 10px;
}
.form-header h3 {
    margin: 0;
    font-size: 18px;
    font-weight: bold;
}
.form-group { margin-bottom: 1rem; }
.form-group label { display: block; margin-bottom: .5rem; font-weight: bold; font-size: 14px; }
.form-group input, .form-group textarea, .form-group select { width: 100%; padding: 8px 12px; font-size: 14px; border: 1px solid #ccc; border-radius: 4px; box-sizing: border-box; }
.btn-wrap { margin-top: 20px; text-align: center; border-top: 1px solid #eee; padding-top: 20px; }
.btn-wrap button { padding: 8px 20px; border-radius: 4px; border: 1px solid #ccc; cursor: pointer; margin: 0 5px; background: #fff; }
.btn-wrap button.save { background-color: #007bff; color: white; border-color: #007bff; }
.reserved-word-wrap { display: flex; flex-wrap: wrap; gap: 5px; }
.reserved-word-wrap button { padding: 5px 10px; border: 1px solid #ccc; background-color: #f0f0f0; cursor: pointer; border-radius: 3px; font-size: 12px; }
.template-list-wrap {
    border: 1px solid #ccc;
    padding: 10px;
    height: 100%;
    min-height: 200px;
    border-radius: 4px;
    background-color: #f9f9f9;
    overflow-y: auto;
}

.template-item { 
    font-size: 13px; 
    color: #666; 
    padding: 10px; 
    border-bottom: 1px solid #eee; 
    cursor: pointer; 
    text-overflow: ellipsis; 
    white-space: nowrap; 
    overflow: hidden; 
}


.template-item:hover { background-color: #e9e9e9; }
/* ================= 5개 버튼 세트 & 이미지 세트를 위한 신규 스타일 ================= */

/* 세트 전체를 감싸는 영역 */
.button-set, .image-set {
    margin-bottom: 15px; 
    padding: 15px;
    border: 1px solid #eee;
    border-radius: 6px;
    background-color: #fafafa;
}

/* "버튼 1", "이미지 첨부" 등의 타이틀 */
.button-set .button-title, .image-set .set-title {
    font-weight: bold;
    font-size: 14px;
    margin-bottom: 10px;
    color: #333;
}

/* 가로 배치를 위한 폼 그룹 레이아웃 */
.button-set .form-group, .image-set .form-group {
    display: flex;
    align-items: center; 
    margin-bottom: 10px; 
}

/* 마지막 폼 그룹은 하단 여백 제거 */
.button-set .form-group:last-child, .image-set .form-group:last-child {
    margin-bottom: 0;
}

/* 라벨 넓이 및 정렬 고정 */
.button-set .form-group label, .image-set .form-group label {
    display: block;
    font-weight: bold;
    font-size: 13px;
    width: 60px; /* 라벨 너비 고정 */
    margin-bottom: 0; 
    text-align: left;
    color: #555;
}

/* 인풋 필드 영역 확장 */
.button-set .form-group input, .image-set .form-group input {
    flex: 1; 
    padding: 8px 12px;
    font-size: 14px;
    border: 1px solid #ccc;
    border-radius: 4px;
    background-color: #fff;
}

/* ================= 그룹 트리 스타일 ================= */
.group-wrap {
    margin-bottom: 15px;
}

.group-title {
    font-weight: bold;
    font-size: 14px;
    color: #333;
    padding: 8px 10px;
    background-color: #e9ecef;
    border-radius: 4px;
    margin-bottom: 5px;
    /* 👇 추가된 속성들 */
    cursor: pointer; /* 마우스 오버 시 손가락 모양으로 변경 */
    display: flex;
    justify-content: space-between; /* 텍스트와 화살표를 양 끝으로 배치 */
    align-items: center;
    transition: background-color 0.2s; /* 부드러운 색상 전환 */
}

.group-title:hover {
    background-color: #dee2e6; /* 마우스 올렸을 때 살짝 어두워지는 효과 */
}

.toggle-arrow {
    font-size: 11px;
    color: #888;
}

.template-item { 
    font-size: 13px; 
    color: #666; 
    padding: 8px 10px 8px 25px; /* 왼쪽 패딩을 25px로 주어 들여쓰기 효과 */
    border-bottom: 1px solid #eee; 
    cursor: pointer; 
    text-overflow: ellipsis; 
    white-space: nowrap; 
    overflow: hidden; 
}

.template-item:hover { 
    background-color: #f1f3f5; 
}
</style>
