<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue';
import { usrmngrStore } from '@/stores/usrmngr';
import { groupStore } from '@/stores/group';
import { usrmngrGroupRelationStore } from '@/stores/usrmngrGroupRelation';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import SettingUsrmngrForm from './SettingUsrmngrForm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const util = inject('util');

const storeUsrmngr = usrmngrStore();
const storeGroup = groupStore();
const storeUsrmngrGroupRelation = usrmngrGroupRelationStore();

const refSettingUsrmngrForm = ref();

const flagSettingUsrmngrForm = ref(false);

const list = ref([]);

const confirmMessage = ref('');
const loading = ref(false);
const loadingGroup = ref(false);

//event
let selectedItem = null;

onMounted(() => {
	util.setEvent('mousedown', document.querySelector('body'), bodyMouseDown);
	util.setEvent('mousemove', document.querySelector('body'), bodyMouseMove);
	util.setEvent('mouseup', document.querySelector('body'), bodyMouseUp);
	util.setEvent('mouseleave', document.querySelector('body'), bodyMouseLeave);

	storeUsrmngrGroupRelation.list = [];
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

	let eleInGroupList = document.querySelector('.in-group-list');

	if (util.isPointInsideElement({ x: e.pageX, y: e.pageY }, eleInGroupList)) {
		if (selectedItem.classList.contains('group')) {
			if ('xur_id' in selectedObj.value) {
				//상단 사용자 선택되어 있으면
				let tempMenuObj = JSON.parse(selectedItem.querySelector('input[name=group]').value);

				if (storeUsrmngrGroupRelation.list.filter(obj => obj.group_idx == tempMenuObj.group_idx).length) {
					emit('alertMessage', '이미 등록된 그룹입니다.');

					if (selectedItem) {
						selectedItem.style.opacity = 1;
						selectedItem = null;
					}

					if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
					return;
				}

				loadingGroup.value = true;
				storeUsrmngrGroupRelation
					.insert({ ...tempMenuObj, ...selectedObj.value })
					.then(data => {
						if (data.status == '200') {
							fnUserGroupList();
						} else {
							emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
						}
					})
					.catch(error => {
						emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
					})
					.finally(() => {
						loadingGroup.value = false;

						if (selectedItem) {
							selectedItem.style.opacity = 1;
							selectedItem = null;
						}

						if (document.querySelector('.menu-moving')) document.querySelector('.menu-moving').remove();
					});
			} else {
				emit('alertMessage', '선택된 사용자가 없습니다.');
				if (selectedItem) {
					selectedItem.style.opacity = 1;
					selectedItem = null;
				}

				if (document.querySelector('.setting-moving')) document.querySelector('.setting-moving').remove();
			}
		}
	} else {
		if (selectedItem.classList.contains('in-group')) {
			let tempMenuObj = JSON.parse(selectedItem.querySelector('input[name=group]').value);

			loadingGroup.value = true;
			storeUsrmngrGroupRelation
				.del({ ...tempMenuObj, ...selectedObj.value })
				.then(data => {
					fnUserGroupList();
				})
				.catch(error => {
					emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
				})
				.finally(() => {
					loadingGroup.value = false;
				});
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

const selectedObj = ref({});
const fnSelected = obj => {
	selectedObj.value = obj;

	fnUserGroupList();
};

const fnUserGroupList = () => {
	loading.value = true;
	storeUsrmngrGroupRelation
		.getList(selectedObj.value.xur_id)
		.then(data => {
			//console.log(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loading.value = false;
		});
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const fnInsertComplete = () => {
	flagSettingUsrmngrForm.value = false;

	fnList();
};

const fnUpdate = val => {
	flagSettingUsrmngrForm.value = true;

	setTimeout(() => {
		refSettingUsrmngrForm.value.init(JSON.parse(val));
	}, 1);
};

const fnList = () => {
	loading.value = true;
	storeUsrmngr.getUsermngrList();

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

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="usrmngr-wrap">
		<section>
			<h2>사용자 관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap">
						<div class="flex">
							<div class="flex-section"></div>
							<div class="flex-section text-right">
								<button v-on:click="flagSettingUsrmngrForm = true"><IconPlus /> 사용자 추가</button>
							</div>
						</div>

						<SettingUsrmngrForm
							ref="refSettingUsrmngrForm"
							v-if="flagSettingUsrmngrForm"
							@insertComplete="fnInsertComplete"
							@modalClose="flagSettingUsrmngrForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>

					<div class="item-wrap">
						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="200px" />
									<col width="200px" />
									<col width="100px" />
								</colgroup>
								<thead>
									<tr>
										<th>아이디</th>
										<th>성명</th>
										<th>사용중지여부</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr
										v-for="(data, index) in storeUsrmngr.usrmngrList"
										v-bind:style="selectedObj == data ? 'background-color: #ccc' : ''"
									>
										<td v-on:click="fnSelected(data)" class="cursor">{{ data.xur_id }}</td>
										<td v-on:click="fnSelected(data)" class="cursor">{{ data.xur_name }}</td>
										<td v-on:click="fnSelected(data)" class="cursor">{{ data.xur_stop }}</td>
										<td>
											<button v-on:click="fnUpdate(JSON.stringify(data))">
												<IconModify />
											</button>
										</td>
									</tr>
									<tr v-if="storeUsrmngr.usrmngrList.length == 0">
										<td colspan="5">등록된 데이터가 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loading" />
			<ModalConfirm
				v-if="confirmMessage"
				dynamicId="modalConfirm"
				:msg="confirmMessage"
				@modalClose="confirmMessage = ''"
				@exYes="fnDeleteComplete"
			/>
		</section>

		<section>
			<h2>사용자그룹 설정</h2>
			<div class="flex mt-10">
				<div class="h-350 flex-section mx-10">
					<h3>그룹 목록</h3>
					<div class="border h-320 over-y-auto" style="background-color: #58a0c8">
						<div class="user group" v-for="group in storeGroup.list">
							<input type="hidden" name="group" v-bind:value="JSON.stringify(group)" />
							{{ group.name }}
						</div>
					</div>
				</div>
				<div class="w-300"></div>
				<div class="h-350 flex-section">
					<h3>사용자 소속 그룹</h3>
					<div class="in-group-list border h-320 over-y-auto">
						<div class="user in-group" v-for="group in storeUsrmngrGroupRelation.list">
							<input type="hidden" name="group" v-bind:value="JSON.stringify(group)" />
							{{ group.group_name }}
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loadingGroup" />
		</section>
	</div>
</template>

<style>
.usrmngr-wrap {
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

	.h-350 {
		height: 350px;
	}
	.h-320 {
		height: 320px;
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
	width: 150px;
	cursor: pointer;
	background: #fdf5aa;
	box-shadow: 1px 1px 1px 1px #555555;
}
</style>
