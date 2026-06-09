import { ref, computed } from 'vue';
import { defineStore } from 'pinia';
import { mande } from 'mande';
import { commonStore } from '@/stores/common';

const storeCommon = commonStore();

let localApi = mande('')
if(import.meta.env.MODE === 'development') localApi = mande(storeCommon.apiServerUrl)

//닥톡 온라인(네이버/카카오톡/당근 기타 예약)
export const onlineReserveStore = defineStore('onlineReserve', () => {
	//온닥서버 스케줄러 시작
	async function onlineReserveSchedulerStart() {
		return await localApi.get('/onlineReserveSchedulerStart', { 
            query: {cron: 10},
            headers: {'token': storeCommon.token}
        });
	}

	//온닥서버 스케줄러 멈춤
	async function onlineReserveSchedulerStop() {
		return await localApi.get('/onlineReserveSchedulerStop', { 
            query: {},
            headers: {'token': storeCommon.token}
        });
	}

	async function getOnlineReserveMedroom() {
		return await localApi.get('/crmOnlineReserveMedroom', { 
            query: {},
            headers: {'token': storeCommon.token}
        });
	}

	const onlineReserveData = ref({});

	async function getOnlineReserve() {
		this.onlineReserveData = await localApi.get('/crmOnlineReserve', { 
				query: {rev_confirm: 'N'},
				headers: {'token': storeCommon.token}
			});
	}

	//예약중 상태로 변경
	async function putOnlineReserveIng(obj) {
		let formData = new FormData();
		formData.append('rev_bookingkey', obj.rev_bookingkey);
		formData.append('rev_confirm', obj.rev_confirm);
		formData.append('rev_cell', obj.rev_cell);

		return await localApi.put('/crmOnlineReserve', formData, {headers: {'token': storeCommon.token}});
	}

	//예약 거절
	async function putOnlineReserveRefuse(obj) {
		let formData = new FormData();
		formData.append('rev_bookingkey', obj.rev_bookingkey);
		formData.append('rev_confirm', obj.rev_confirm);
		formData.append('rev_state', obj.rev_state);
		formData.append('rev_cancelleddesc', obj.rev_cancelleddesc);

		return await localApi.put('/crmOnlineReserve', formData, {headers: {'token': storeCommon.token}});
	}

	return {
		getOnlineReserveMedroom,
		getOnlineReserve,
		onlineReserveData,
		putOnlineReserveIng,
		putOnlineReserveRefuse,
		onlineReserveSchedulerStart,
		onlineReserveSchedulerStop,
	};
});
