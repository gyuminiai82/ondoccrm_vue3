<script setup>
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { usrmngrStore } from '@/stores/usrmngr';
import { commonStore } from '@/stores/common';

const router = useRouter();
const storeCommon = commonStore();
const storeUsrmngr = usrmngrStore();

onMounted(() => {
	if (storeCommon.loginCheck) storeUsrmngr.getAuthMenuList(storeCommon.memberId);
});

if (storeCommon.loginCheck) router.push('/operationSchedule');
else router.push('/login');
</script>

<template></template>

<style></style>
