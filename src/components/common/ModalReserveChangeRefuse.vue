<script setup>
import { ref, onMounted } from 'vue';
import IconClose from '../icons/IconClose.vue';

onMounted(() => {});

const emit = defineEmits(['modalClose', 'reserveRefuse', 'reserveChange']);
</script>

<template>
	<div class="modal-reserve-change-refuse-cancel">
		<div class="popup-wrap">
			<div class="title-wrap">
				<h2>확 인</h2>
				<div class="close">
					<IconClose v-on:click="emit('modalClose', {})" />
				</div>
			</div>
			<div class="content-wrap">
				<div>
					<span>요청일시에 예약이 완료되어 예약이 불가능합니다.</span>
				</div>
			</div>
			<div class="btn-wrap">
				<button v-on:click="emit('reserveRefuse', {})">예약거절</button>
				<button v-on:click="emit('reserveChange', {})" class="active">예약변경</button>
			</div>
		</div>
	</div>

	<div class="modal-background"></div>
</template>

<style scoped>
.modal-reserve-change-refuse-cancel {
	z-index: 100000001;
	position: fixed;
	display: flex;

	top: 0;
	left: 0;

	width: 90vw;
	height: 90vh;

	align-items: center;
	justify-content: center;

	.popup-wrap {
		box-shadow: 0px 2px 2px 0px rgba(0, 0, 0, 0.5), inset 0px -3px 6px -2px rgba(181, 136, 136, 0.3);

		width: 600px;
		min-height: 100px;

		margin-bottom: 200px;
		margin-left: 200px;

		background-color: #fff;
		border: 3px solid #009fe3;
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

			.close {
				display: flex;
				align-items: center;

				text-align: right;
				width: 20px;

				cursor: pointer;
			}
		}

		.content-wrap {
			.content {
				margin: 10px 0 0 0;
			}
			padding: 20px 20px 0 20px;

			span {
				font-size: 24px;
			}

			label {
				width: 60px;
			}

			input {
				width: 85%;
			}
		}

		.btn-wrap {
			padding: 20px 0 20px 0;

			text-align: center;

			button {
				font-size: 24px;
				width: 150px;
				margin: 5px 20px;
				padding: 10px;
			}
		}
	}
}

.modal-background {
	z-index: 100000000;
	position: fixed;

	top: 0;
	left: 0;

	width: 100vw;
	height: 100vh;

	background-color: #ccc;
	opacity: 0.5;
}
</style>
