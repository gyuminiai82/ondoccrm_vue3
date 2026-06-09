<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue';
import { groupStore } from '@/stores/group';
import { groupMenuRelationStore } from '@/stores/groupMenuRelation';
import SettingGroupForm from './SettingGroupForm.vue';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const util = inject('util');

const storeGroup = groupStore();
const storeGroupMenuRelation = groupMenuRelationStore();

const refSettingGroupForm = ref();

const flagSettingGroupForm = ref(false);
const confirmMessage = ref('');
const loading = ref(false);

const arrMenu = ref([
	{ menu_code: 'operationSchedule', name: '스케줄러' },
	{ menu_code: 'sms', name: '문자발송' },
	{ menu_code: 'kakao', name: '카카오톡' },
	{ menu_code: 'patient', name: '환자목록' },
	{ menu_code: 'memo', name: '메모내역' },
	{ menu_code: 'unpaid', name: '미수내역' },
	{ menu_code: 'statistics', name: '통계' },
	{ menu_code: 'setting', name: '환경설정' },
]);

const arrGroupMenu = ref([]);

//event
let selectedItem = null;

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

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const bodyMouseDown = e => {
	let ele = e.target;

	if (ele.closest('.menu')) {
		selectedItem = ele.closest('.menu');
		selectedItem.style.opacity = 0.5;
	}
};
const bodyMouseMove = e => {
	if (selectedItem) {
		if (!document.querySelector('.menu-moving')) {
			let tagItem = '';
			tagItem =
				'<div class="menu-moving" style="left: ' +
				(e.pageX - 75) +
				'px; top: ' +
				(e.pageY - 20) +
				'px">' +
				selectedItem.innerHTML +
				'</div>';

			document.querySelector('body').insertAdjacentHTML('beforeend', tagItem);
		} else {
			document.querySelector('.menu-moving').style.top = e.pageY - 20 + 'px';
			document.querySelector('.menu-moving').style.left = e.pageX - 75 + 'px';
		}

		return;
	}
};
const bodyMouseUp = e => {
	if (!selectedItem) return;

	let eleGroupMenuList = document.querySelector('.group-menu-list');

	//isPointInsideElement함수로 좌표가 element에 포함되는지 확인
	if (util.isPointInsideElement({ x: e.pageX, y: e.pageY }, eleGroupMenuList)) {
		if (selectedItem.classList.contains('group-menu')) {
			if (selectedItem) {
				selectedItem.style.opacity = 1;
				selectedItem = null;
			}

			if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
			return;
		}

		if (selectedItem.classList.contains('menu')) {
			//todo db insert
			//console.log(selectedItem.querySelector('input[name=menu]').value);

			if ('group_idx' in selectedObj.value) {
				//선택된 그룹 값이 있으면
				let tempMenuObj = JSON.parse(selectedItem.querySelector('input[name=menu]').value);

				if (arrGroupMenu.value.filter(obj => obj.menu_code == tempMenuObj.menu_code).length) {
					emit('alertMessage', '이미 등록된 메뉴입니다.');

					if (selectedItem) {
						selectedItem.style.opacity = 1;
						selectedItem = null;
					}

					if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
					return;
				}

				loading.value = true;
				storeGroupMenuRelation
					.insert({ ...tempMenuObj, ...selectedObj.value })
					.then(data => {
						if (data.status == '200') {
							arrGroupMenu.value.push(tempMenuObj);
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

						if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
					});
			} else {
				emit('alertMessage', '선택된 그룹이 없습니다.');
				if (selectedItem) {
					selectedItem.style.opacity = 1;
					selectedItem = null;
				}

				if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
			}
		}
	} else {
		if (selectedItem.classList.contains('group-menu')) {
			let tempMenuObj = JSON.parse(selectedItem.querySelector('input[name=menu]').value);

			loading.value = true;
			storeGroupMenuRelation
				.del({ ...tempMenuObj, ...selectedObj.value })
				.then(data => {
					arrGroupMenu.value = [];
					data.forEach(obj => {
						arrGroupMenu.value.push(arrMenu.value.find(menu => menu.menu_code == obj.menu_code));
					});
				})
				.catch(error => {
					emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
				})
				.finally(() => {
					loading.value = false;
				});
		}

		if (selectedItem) {
			selectedItem.style.opacity = 1;
			selectedItem = null;
		}

		if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
	}
};
const bodyMouseLeave = () => {
	if (selectedItem) {
		selectedItem.style.opacity = 1;
		selectedItem = null;
	}

	if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
};

const fnList = () => {
	loading.value = true;
	storeGroup
		.getList()
		.then(data => {})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnInsertComplete = () => {
	flagSettingGroupForm.value = false;

	fnList();
};

const fnUpdate = val => {
	flagSettingGroupForm.value = true;

	setTimeout(() => {
		refSettingGroupForm.value.init(JSON.parse(val));
	}, 1);
};

let tempObjDelete = null;
const fnDelete = obj => {
	tempObjDelete = obj;

	confirmMessage.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteComplete = () => {
	loading.value = true;
	storeGroup
		.del(tempObjDelete)
		.then(data => {
			if (data.status == '200') {
				fnInsertComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loading.value = false;
		});

	confirmMessage.value = '';
};

const selectedObj = ref({});
const fnSelected = obj => {
	selectedObj.value = obj;

	fnGroupMenuList();
};

const fnGroupMenuList = () => {
	arrGroupMenu.value = [];
	storeGroupMenuRelation
		.getList(selectedObj.value.group_idx)
		.then(data => {
			data.forEach(obj => {
				arrGroupMenu.value.push(arrMenu.value.find(menu => menu.menu_code == obj.menu_code));
			});
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="group-auth-wrap">
		<section>
			<h2>그룹권한 설정</h2>
			<div class="flex mt-10">
				<div class="h-530 flex-section mx-10">
					<h3>메뉴 목록</h3>
					<div class="border h-500 over-y-auto" style="background-color: #58a0c8">
						<div class="menu" v-for="menu in arrMenu">
							<input type="hidden" name="menu" v-bind:value="JSON.stringify(menu)" />{{ menu.name }}
						</div>
					</div>
				</div>
				<div class="w-100px"></div>
				<div class="h-530 flex-section mx-10">
					<h3>그룹 접근메뉴</h3>
					<div class="group-menu-list border h-500 over-y-auto">
						<div class="menu group-menu" v-for="menu in arrGroupMenu">
							<input type="hidden" name="menu" v-bind:value="JSON.stringify(menu)" />{{ menu.name }}
						</div>
					</div>
				</div>
				<div class="w-250 h-530">
					<div class="btn-wrap">
						<div class="flex">
							<div class="flex-section"></div>
							<div class="flex-section text-right">
								<button v-on:click="flagSettingGroupForm = true"><IconPlus /> 그룹 추가</button>
							</div>
						</div>

						<SettingGroupForm
							ref="refSettingGroupForm"
							v-if="flagSettingGroupForm"
							@insertComplete="fnInsertComplete"
							@modalClose="flagSettingGroupForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>
					<div class="border">
						<div class="h-460 over-y-auto">
							<table>
								<colgroup>
									<col width="*" />
									<col width="100px" />
								</colgroup>
								<thead>
									<tr>
										<th>그룹명</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="obj in storeGroup.list" v-bind:style="selectedObj == obj ? 'background-color: #ccc' : ''">
										<td v-on:click="fnSelected(obj)" class="cursor">{{ obj.name }}</td>
										<td>
											<button class="mr-5" v-on:click="fnUpdate(JSON.stringify(obj))">
												<IconModify />
											</button>
											<button v-on:click="fnDelete(obj)"><IconTrash /></button>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>
			<Loading v-if="loading" />
		</section>
	</div>

	<ModalConfirm
		v-if="confirmMessage"
		dynamicId="modalConfirm"
		:msg="confirmMessage"
		@modalClose="confirmMessage = ''"
		@exYes="fnDeleteComplete"
	/>
</template>

<style>
.group-auth-wrap {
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
				}
			}

			.input {
				flex: none;
				width: 320px;
			}
		}
	}
	.btn-wrap {
		position: relative;

		width: 100%;
		padding: 0 5px;
		margin-bottom: 12px;

		button {
			margin: 0 5px;
			padding: 9 5px;
			height: 30px;

			border: 1px solid #000;

			background-color: #fff;
		}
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

				&.cursor {
					cursor: pointer;
				}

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

	.flex {
		display: flex;

		.flex-section {
			flex: 1 1 0;

			.menu,
			.user {
				border: 1px solid #000;
				border-radius: 1rem;
				text-align: center;
				padding: 7px;
				margin: 5px auto;
				width: 150px;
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

	h3 {
		text-align: center;
		font-size: 1rem;
		font-weight: bold;
	}
	.h-460 {
		height: 460px;
	}
	.h-500 {
		height: 500px;
	}

	.h-530 {
		height: 530px;
	}

	.h-320 {
		height: 320px;
	}

	.h-300 {
		height: 300px;
	}

	.h-280 {
		height: 280px;
	}
	.w-100px {
		width: 100px;
	}
	.w-200 {
		width: 200px;
	}
	.w-300 {
		width: 300px;
	}
	.w-250 {
		width: 250px;
	}
	.w-400 {
		width: 500px;
	}
	.w-500 {
		width: 500px;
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

.menu-moving {
	z-index: 999999999;
	position: absolute;
	border: 1px solid #000;
	border-radius: 1rem;
	text-align: center;
	padding: 7px;
	margin: 5px auto;
	width: 150px;
	cursor: pointer;
	background: #fdf5aa;
	box-shadow: 1px 1px 1px 1px #555555;
}
</style>
