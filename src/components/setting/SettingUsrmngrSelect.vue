<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue';
import { usrmngrStore } from '@/stores/usrmngr';
import { usrmngrSelectRelationStore } from '@/stores/usrmngrSelectRelation';
import { settingStore } from '@/stores/setting';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import SettingUsrmngrForm from './SettingUsrmngrForm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const util = inject('util');

const storeSetting = settingStore();
const storeUsrmngr = usrmngrStore();
const storeUsrmngrSelectRelation = usrmngrSelectRelationStore();

const refSettingUsrmngrForm = ref();

const flagSettingUsrmngrForm = ref(false);

const list = ref([]);

const confirmMessage = ref('');
const loading = ref(false);

//event
let selectedItem = null;
let tempMenu = null;

onMounted(() => {
	util.setEvent('mousedown', document.querySelector('body'), bodyMouseDown);
	util.setEvent('mousemove', document.querySelector('body'), bodyMouseMove);
	util.setEvent('mouseup', document.querySelector('body'), bodyMouseUp);
	util.setEvent('mouseleave', document.querySelector('body'), bodyMouseLeave);

	fnList();
});

onUnmounted(() => {
	document.querySelector('body').removeEventListener('mousedown', bodyMouseDown);
	document.querySelector('body').removeEventListener('mousemove', bodyMouseMove);
	document.querySelector('body').removeEventListener('mouseup', bodyMouseUp);
	document.querySelector('body').removeEventListener('mouseleave', bodyMouseLeave);
});

const bodyMouseDown = e => {
	let ele = e.target;

	if (ele.closest('.user')) {
		selectedItem = ele.closest('.user');
		selectedItem.style.opacity = 0.5;
	}
};

const bodyMouseMove = e => {
	if (selectedItem) {
		if (!document.querySelector('.setting-moving')) {
			let tagItem = '';
			tagItem =
				'<div class="setting-moving" style="left: ' +
				(e.pageX - 75) +
				'px; top: ' +
				(e.pageY - 20) +
				'px">' +
				selectedItem.innerHTML +
				'</div>';

			document.querySelector('body').insertAdjacentHTML('beforeend', tagItem);
		} else {
			document.querySelector('.setting-moving').style.top = e.pageY - 20 + 'px';
			document.querySelector('.setting-moving').style.left = e.pageX - 75 + 'px';
		}

		return;
	}
};

const bodyMouseUp = e => {
	if (!selectedItem) return;

	let eleReceiptList = document.querySelector('.receipt-list');
	let eleCounselList = document.querySelector('.counsel-list');
	let eleTherapistList = document.querySelector('.therapist-list');

	if (util.isPointInsideElement({ x: e.pageX, y: e.pageY }, eleReceiptList)) {
		if (!selectedItem.classList.contains('counsel')) {
			let tempObj = JSON.parse(selectedItem.querySelector('input[name=user]').value);

			if (
				storeUsrmngrSelectRelation.list.filter(obj => obj.gubun == 'receipt').filter(obj => obj.usrmngr_id == tempObj.xur_id).length
			) {
				emit('alertMessage', '이미 등록된 사용자입니다.');

				if (selectedItem) {
					selectedItem.style.opacity = 1;
					selectedItem = null;
				}

				if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
				return;
			}

			loading.value = true;
			storeUsrmngrSelectRelation
				.insert({ usrmngr_id: tempObj.xur_id, gubun: 'receipt' })
				.then(data => {
					if (data.status == '200') {
						storeUsrmngrSelectRelation.getList().then(obj => {
							storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
							storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
							storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
						});
					} else {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					}
				})
				.catch(error => {
					emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
				})
				.finally(() => {
					loading.value = false;

					if (selectedItem) {
						selectedItem.style.opacity = 1;
						selectedItem = null;
					}

					if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
				});
		}
	} else {
		if (!selectedItem.classList.contains('user-list')) {
			if (selectedItem.classList.contains('receipt')) {
				let tempObj = JSON.parse(selectedItem.querySelector('input[name=user]').value);

				loading.value = true;
				storeUsrmngrSelectRelation
					.del(tempObj)
					.then(data => {
						storeUsrmngrSelectRelation.getList().then(obj => {
							storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
							storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
							storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
						});
					})
					.catch(error => {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					})
					.finally(() => {
						loading.value = false;
					});
			}
		}
	}

	if (util.isPointInsideElement({ x: e.pageX, y: e.pageY }, eleCounselList)) {
		if (!selectedItem.classList.contains('receipt')) {
			let tempObj = JSON.parse(selectedItem.querySelector('input[name=user]').value);

			if (
				storeUsrmngrSelectRelation.list.filter(obj => obj.gubun == 'counsel').filter(obj => obj.usrmngr_id == tempObj.xur_id).length
			) {
				emit('alertMessage', '이미 등록된 사용자입니다.');

				if (selectedItem) {
					selectedItem.style.opacity = 1;
					selectedItem = null;
				}

				if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
				return;
			}
			loading.value = true;
			storeUsrmngrSelectRelation
				.insert({ usrmngr_id: tempObj.xur_id, gubun: 'counsel' })
				.then(data => {
					if (data.status == '200') {
						storeUsrmngrSelectRelation.getList().then(obj => {
							storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
							storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
							storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
						});
					} else {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					}
				})
				.catch(error => {
					emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
				})
				.finally(() => {
					loading.value = false;

					if (selectedItem) {
						selectedItem.style.opacity = 1;
						selectedItem = null;
					}

					if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
				});
		}
	} else {
		if (!selectedItem.classList.contains('user-list')) {
			if (selectedItem.classList.contains('counsel')) {
				let tempObj = JSON.parse(selectedItem.querySelector('input[name=user]').value);

				loading.value = true;
				storeUsrmngrSelectRelation
					.del(tempObj)
					.then(data => {
						storeUsrmngrSelectRelation.getList().then(obj => {
							storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
							storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
							storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
						});
					})
					.catch(error => {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					})
					.finally(() => {
						loading.value = false;
					});
			}
		}
	}

	if (util.isPointInsideElement({ x: e.pageX, y: e.pageY }, eleTherapistList)) {
		if (!selectedItem.classList.contains('therapist')) {
			let tempObj = JSON.parse(selectedItem.querySelector('input[name=user]').value);

			if (
				storeUsrmngrSelectRelation.list.filter(obj => obj.gubun == 'therapist').filter(obj => obj.usrmngr_id == tempObj.xur_id).length
			) {
				emit('alertMessage', '이미 등록된 사용자입니다.');

				if (selectedItem) {
					selectedItem.style.opacity = 1;
					selectedItem = null;
				}

				if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
				return;
			}
			loading.value = true;
			storeUsrmngrSelectRelation
				.insert({ usrmngr_id: tempObj.xur_id, gubun: 'therapist' })
				.then(data => {
					if (data.status == '200') {
						storeUsrmngrSelectRelation.getList().then(obj => {
							storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
							storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
							storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
						});
					} else {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					}
				})
				.catch(error => {
					emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
				})
				.finally(() => {
					loading.value = false;

					if (selectedItem) {
						selectedItem.style.opacity = 1;
						selectedItem = null;
					}

					if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
				});
		}
	} else {
		if (!selectedItem.classList.contains('user-list')) {
			if (selectedItem.classList.contains('therapist')) {
				let tempObj = JSON.parse(selectedItem.querySelector('input[name=user]').value);

				loading.value = true;
				storeUsrmngrSelectRelation
					.del(tempObj)
					.then(data => {
						storeUsrmngrSelectRelation.getList().then(obj => {
							storeSetting.receptionistList = obj.filter(obj => obj.gubun == 'receipt');
							storeSetting.counselorList = obj.filter(obj => obj.gubun == 'counsel');
							storeSetting.therapistList = obj.filter(obj => obj.gubun == 'therapist');
						});
					})
					.catch(error => {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					})
					.finally(() => {
						loading.value = false;
					});
			}
		}
	}

	if (selectedItem) {
		selectedItem.style.opacity = 1;
		selectedItem = null;
	}

	if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
};

const bodyMouseLeave = e => {
	if (selectedItem) {
		selectedItem.style.opacity = 1;
		selectedItem = null;
	}

	if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const fnList = () => {
	storeUsrmngr.getUsermngrList();

	storeUsrmngrSelectRelation.getList();
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="usrmngr-select-wrap">
		<section>
			<h2>시술스케줄 접수자/상담자 설정</h2>
			<div class="flex mt-10">
				<div class="h-630 flex-section mx-10">
					<h3>사용자 목록</h3>
					<div class="border h-600 over-y-auto" style="background-color: #58a0c8">
						<div
							class="user user-list"
							v-for="user in storeUsrmngr.usrmngrList.filter(obj => {
								return obj.xur_stop != 'Y';
							})"
						>
							<input type="hidden" name="user" v-bind:value="JSON.stringify(user)" />
							{{ user.xur_name }}({{ user.xur_id }})
						</div>
					</div>
				</div>
				<div class="w-50"></div>
				<div class="h-630 flex-section mx-10">
					<h3>접수자</h3>
					<div class="receipt-list border h-600 over-y-auto">
						<div class="user receipt" v-for="user in storeUsrmngrSelectRelation.list.filter(obj => obj.gubun == 'receipt')">
							<input type="hidden" name="user" v-bind:value="JSON.stringify(user)" />
							{{ user.user_name }}({{ user.usrmngr_id }})
						</div>
					</div>
				</div>
				<div class="h-630 flex-section mx-10">
					<h3>상담자</h3>
					<div class="counsel-list border h-600 over-y-auto">
						<div class="user counsel" v-for="user in storeUsrmngrSelectRelation.list.filter(obj => obj.gubun == 'counsel')">
							<input type="hidden" name="user" v-bind:value="JSON.stringify(user)" />
							{{ user.user_name }}({{ user.usrmngr_id }})
						</div>
					</div>
				</div>
				<div class="h-630 flex-section">
					<h3>치료사</h3>
					<div class="therapist-list border h-600 over-y-auto">
						<div class="user therapist" v-for="user in storeUsrmngrSelectRelation.list.filter(obj => obj.gubun == 'therapist')">
							<input type="hidden" name="user" v-bind:value="JSON.stringify(user)" />
							{{ user.user_name }}({{ user.usrmngr_id }})
						</div>
					</div>
				</div>
			</div>
			<Loading v-if="loading" />
		</section>
	</div>
</template>

<style>
.usrmngr-select-wrap {
	margin-bottom: 50px;
	section {
		box-shadow: 5px 5px 5px 5px #efefef;

		width: 800px;
		margin-top: 30px;
		position: relative;
		padding: 10px;

		border: 1px solid #ccc;
		border-radius: 5px;

		h2 {
			position: absolute;
			top: -10px;

			padding: 0 5px;

			font-size: 14px;
			font-weight: bold;
			color: #999;

			background-color: #fff;
		}

		.wrap {
			display: flex;

			.section-column {
				flex: 1 1 0;

				padding: 10px;

				.item-wrap {
					margin: 10px 0 0 0;
					padding: 10px;

					border: 1px solid #ccc;
					border-radius: 5px;

					.scroll-wrap {
						overflow: auto;
						height: 250px;
					}

					table {
						width: 100%;
						border-collapse: separate;
						border-spacing: 0;

						border-left: 1px solid #000;

						thead {
							position: sticky;
							background-color: #efefef;
							top: 0;

							tr {
								th {
									position: sticky;
									top: 0;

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
								padding: 5px 0;
								text-align: center;
								border-right: 1px solid #000;
								border-bottom: 1px solid #000;

								button {
									border: 1px solid #000;
									background-color: #fff;

									svg {
										display: flex;
									}
								}

								svg {
									cursor: pointer;
								}
							}

							td .color {
								display: inline-block;
								padding: 1px 10px;

								width: 70px;

								vertical-align: middle;

								border: 1px solid #000;
							}
						}
					}
				}

				.btn-wrap {
					position: relative;

					width: 100%;
					padding: 0 5px;

					button {
						margin: 0 5px;
						padding: 9 5px;
						height: 30px;

						border: 1px solid #000;

						background-color: #fff;
					}
				}
			}

			.input {
				flex: none;
				width: 320px;
			}
		}
	}

	.flex {
		display: flex;

		.flex-section {
			flex: 1 1 0;

			h3 {
				text-align: center;
				font-size: 1rem;
				font-weight: bold;
			}

			.user {
				border: 1px solid #000;
				border-radius: 1rem;
				text-align: center;
				padding: 7px;
				margin: 5px auto;
				width: 130px;
				cursor: pointer;
				background: #fdf5aa;
				box-shadow: 1px 1px 1px 1px #555555;
			}
		}

		.border {
			padding: 10px;
			border-radius: 5px;
			border: 1px solid #ccc;

			box-shadow: 2px 2px 2px 2px #efefef;
		}
	}

	.h-350 {
		height: 350px;
	}
	.h-600 {
		height: 600px;
	}
	.h-630 {
		height: 630px;
	}
	.h-320 {
		height: 320px;
	}
	.w-50 {
		width: 50px !important;
	}
	.w-90 {
		width: 90px;
	}

	.w-200 {
		width: 200px;
	}
	.w-300 {
		width: 300px;
	}

	.mt-10 {
		margin-top: 10px;
	}

	.mx-10 {
		margin: 0 10px;
	}

	.over-y-auto {
		overflow-y: auto;
	}
}

.setting-moving {
	z-index: 999999999;
	position: absolute;
	border: 1px solid #000;
	border-radius: 1rem;
	text-align: center;
	padding: 7px;
	margin: 5px auto;
	width: 130px;
	cursor: pointer;
	background: #fdf5aa;
	box-shadow: 1px 1px 1px 1px #555555;
}
</style>
