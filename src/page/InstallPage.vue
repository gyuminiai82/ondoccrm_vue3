<script setup>
import * as bootstrap from 'bootstrap/dist/js/bootstrap.bundle';
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { commonStore } from '@/stores/common';
import { loginStore } from '@/stores/login';
import { installStore } from '@/stores/install';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';

const storeCommon = commonStore();
const storeLogin = loginStore();
const storeInstall = installStore();

const router = useRouter();

//ref를 사용 안하면 바인딩이 안되어 화면에 실시간 적용이 안됨
const msgHosnumValue = ref(false);

const msgNotExistHosnum = ref(false);
const msgPasswdFail = ref(false);

const hosnum = ref('');

const alertMessage = ref('');
const loading = ref(false);

const fnInstall = () => {
    fnMsgReset();

    if (!hosnum.value) {
		msgHosnumValue.value = true;
	}

    storeCommon.setHosnum(hosnum.value);

    if (hosnum.value && hosnum.value.length != 8) {
		msgNotExistHosnum.value = true;
	}

    if (msgHosnumValue.value || msgNotExistHosnum.value) return;

    loading.value = true;
	storeLogin
		.getHospital(hosnum.value)
		.then(function (data) {
			if (data.data.length == 0) {
				msgNotExistHosnum.value = true;

				return;
			}

			//병원정보 쿠키에 set
			storeCommon.setHospital(data.data[0]);

			storeInstall.procInstall()
			.then((data) => {
				alertMessage.value = '설치가 완료되었습니다.';
				setTimeout(() => {
					router.push('/login');
				}, 1000)
			})
			.catch((error) => {
				alertMessage.value = '설치시 에러가 발생했습니다.';
			})
			.finally(() => {
				loading.value = false;
			})
        });
}

const fnMsgReset = () => {
	msgHosnumValue.value = false;

	msgNotExistHosnum.value = false;
	msgPasswdFail.value = false;
};

document.querySelector('body').style.background = 'linear-gradient(130deg, rgb(210, 224, 251)50%, rgb(202, 218, 252) 50%)';
</script>

<template>
    <div class="container">
		<div class="install-wrap">
			<h1>온닥 CRM 테이블 설치</h1>

			<div class="div-wrap">
				<div class="label">요양기관기호</div>
				<div>
					<input name="hosnum" v-model="hosnum" type="text" placeholder="요양기관기호 입력" />
				</div>
			</div>
			<div v-if="msgHosnumValue" class="alert alert-danger" role="alert">요양기관기호를 입력하세요.</div>
			<div v-if="msgNotExistHosnum" class="alert alert-danger" role="alert">존재하지 않는 요양기관기호입니다.</div>
			
			<div>
				<button class="btn" v-on:click="fnInstall">설치하기</button>
			</div>
		</div>

		<ModalAlert v-if="alertMessage" dynamicId="modalAlert" :msg="alertMessage" @modalClose="alertMessage = ''" />

		<Loading v-if="loading" />
	</div>
</template>

<style scoped>
.container {
	height: 100vh;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;

	.install-wrap {
		background: #fff;
		box-shadow: inset 1px 1px 1px #eee;
		width: 400px;
		border-radius: 1rem;
		padding: 20px 40px;
		h1 {
			font-size: 30px;
			margin: 0 0 20px 0;
			text-align: center;
			height: 50px;
		}

		.div-wrap {
			display: flex;
			margin: 5px 0;

			div {
				flex: 1 1 0;
				align-self: center;

				&.label {
					text-align: right;
					padding-right: 10px;
				}

				input::placeholder {
					color: #ccc;
				}
			}
		}

		button {
			width: 100%;
			margin: 10px 0;
			padding: 10px 42px;
			box-shadow: 0px 0px 12px -2px rgba(0, 0, 0, 0.5);
			line-height: 1.25;
			background: rgb(52, 40, 148);
			text-decoration: none;
			color: white;
			font-size: 16px;
			text-transform: uppercase;
			position: relative;
			overflow: hidden;
		}
	}
}
</style>