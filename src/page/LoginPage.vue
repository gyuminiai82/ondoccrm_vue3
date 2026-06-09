<script setup>
import * as bootstrap from 'bootstrap/dist/js/bootstrap.bundle';
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { commonStore } from '@/stores/common';
import { usrmngrStore } from '@/stores/usrmngr';
import { loginStore } from '@/stores/login';
import Loading from '@/components/common/Loading.vue';
import ModalAlert from '@/components/common/ModalAlert.vue';

const router = useRouter();
const storeCommon = commonStore();
const storeLogin = loginStore();
const storeUsrmngr = usrmngrStore();

const alertMessage = ref('');

document.querySelector('body').style.background = 'linear-gradient(130deg, rgb(210, 224, 251)50%, rgb(202, 218, 252) 50%)';

onMounted(() => {});

const fnLogin = () => {
	fnMsgReset();

	if (!hosnum.value) {
		msgHosnumValue.value = true;
	}
	if (!memberId.value) {
		msgIdValue.value = true;
	}
	if (!memberPasswd.value) {
		msgPasswdValue.value = true;
	}

	storeCommon.setHosnum(hosnum.value);
	storeCommon.setMemberId(memberId.value.toUpperCase());

	if (hosnum.value && hosnum.value.length != 8) {
		msgNotExistHosnum.value = true;
	}

	if (msgHosnumValue.value || msgIdValue.value || msgPasswdValue.value || msgNotExistHosnum.value) return;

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

			storeLogin
				.getLogin(memberId.value.toUpperCase(), memberPasswd.value)
				.then(function (data) {
					if (data.xur_id == null) {
						msgPasswdFail.value = true;

						return;
					}

					if (data.xur_pass != data.xur_pass_hash) {
						msgPasswdFail.value = true;

						return;
					}

					storeCommon.setMemberName(data.xur_name);
					storeCommon.setMemberMedroom(data.xur_medroom);
					storeCommon.setMemberGrade(data.xur_grade);
					storeCommon.setLoginCheck(true);

					storeUsrmngr.getAuthMenuList(storeCommon.memberId).then(data => {
						router.push('/operationSchedule');
					});
				})
				.catch(function (error) {
					// 에러 처리
					console.log(error);
					alertMessage.value = '서버가 정상적으로 동작하지 않습니다.<br>서버가 정상적인지 확인 후 다시 시도하세요.';
				})
				.finally(() => {
					loading.value = false;
				});
		})
		.catch(function (error) {
			// 에러 처리
			console.log(error);
		});
};

const fnMsgReset = () => {
	msgHosnumValue.value = false;
	msgIdValue.value = false;
	msgPasswdValue.value = false;

	msgNotExistHosnum.value = false;
	msgPasswdFail.value = false;
};

//ref를 사용 안하면 바인딩이 안되어 화면에 실시간 적용이 안됨
const msgHosnumValue = ref(false);
const msgIdValue = ref(false);
const msgPasswdValue = ref(false);

const msgNotExistHosnum = ref(false);
const msgPasswdFail = ref(false);

const hosnum = ref(storeCommon.hosnum);
const memberId = ref(storeCommon.memberId);
const memberPasswd = ref();

const loading = ref(false);

onUnmounted(() => {
	document.querySelector('body').style.background = '';
});
</script>

<template>
	<div class="container">
		<div class="login-wrap">
			<h1>온닥 CRM</h1>

			<div class="div-wrap">
				<div class="label">요양기관기호</div>
				<div>
					<input name="hosnum" v-model="hosnum" type="text" placeholder="요양기관기호 입력" />
				</div>
			</div>
			<div v-if="msgHosnumValue" class="alert alert-danger" role="alert">요양기관기호를 입력하세요.</div>
			<div v-if="msgNotExistHosnum" class="alert alert-danger" role="alert">존재하지 않는 요양기관기호입니다.</div>
			<div class="div-wrap">
				<div class="label">아이디</div>
				<div>
					<input name="id" v-model="memberId" type="text" placeholder="아이디 입력" />
				</div>
			</div>
			<div v-if="msgIdValue" class="alert alert-danger" role="alert">아이디를 입력하세요.</div>
			<div class="div-wrap">
				<div class="label">비밀번호</div>
				<div>
					<input name="password" v-model="memberPasswd" type="password" placeholder="비밀번호 입력" v-on:keyup.enter="fnLogin" />
				</div>
			</div>
			<div v-if="msgPasswdValue" class="alert alert-danger" role="alert">비밀번호를 입력하세요.</div>
			<div v-if="msgPasswdFail" class="alert alert-danger" role="alert">아이디가 존재하지 않거나 비밀번호가 일치하지 않습니다.</div>
			<div>
				<button class="btn" v-on:click="fnLogin">로그인</button>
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

	.login-wrap {
		background: #fff;
		box-shadow: inset 1px 1px 1px #eee;
		width: 400px;
		border-radius: 1rem;
		padding: 20px 40px;
		h1 {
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
