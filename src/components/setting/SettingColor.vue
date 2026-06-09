<script setup>
import { ref, onMounted, inject } from 'vue';
import { operationScheduleStatusStore } from '@/stores/operationScheduleStatus';
import { setcolorStore } from '@/stores/setcolor';
import { settingStore } from '@/stores/setting';
import SettingStatusForm from './SettingStatusForm.vue';
import SettingColorForm from './SettingColorForm.vue';
import SettingReserveColorForm from './SettingReserveColorForm.vue';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const storeOperationScheduleStatus = operationScheduleStatusStore();
const storeSetcolor = setcolorStore();
const storeSetting = settingStore();

const refSettingForm = ref();
const refSettingStatusForm = ref();
const refSettingColorForm = ref();

const flagSettingForm = ref(false);
const flagSettingStatusForm = ref(false);
const flagSettingColorForm = ref(false);

const listStatus = ref([]);
const listColor = ref([]);

const confirmMessageStatus = ref('');
const loadingStatus = ref();
const confirmMessageColor = ref('');
const loadingColor = ref();
const loading = ref();

onMounted(() => {
	fnListStatus();
	fnListColor();

	if (storeSetting.settingData[0].status_setcolor_use_yn === 'Y') storeSetting.settingData[0].status_setcolor_use_yn = true;
	if (storeSetting.settingData[0].status_setcolor_change_use_yn === 'Y') storeSetting.settingData[0].status_setcolor_change_use_yn = true;
});

const fnCheckClick = e => {
	let ele = e.target;
	let obj = {};

	if (ele.checked) {
		obj[ele.id] = 'Y';
	} else {
		obj[ele.id] = 'N';
	}

	if (ele.id === 'status_setcolor_use_yn') {
		storeSetting.setColorUseYn = obj[ele.id];
	} else if (ele.id === 'status_setcolor_change_use_yn') {
		storeSetting.setColorChangeUseYn = obj[ele.id];
	}

	loading.value = true;
	storeSetting
		.updateColorSetting(obj)
		.then(data => {
			if (data.status == '200') {
				//console.log(storeSetting.settingData[0]);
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
};

const fnUpdateSetting = val => {
	flagSettingForm.value = true;

	setTimeout(() => {
		if (val === 'first') {
			refSettingForm.value.init({
				gubun: val,
				background_color: storeSetting.settingData[0].status_first_background_color,
				color: storeSetting.settingData[0].status_first_color,
			});
		} else {
			refSettingForm.value.init({
				gubun: val,
				background_color: storeSetting.settingData[0].status_re_background_color,
				color: storeSetting.settingData[0].status_re_color,
			});
		}
	}, 1);
};

const insertSettingComplete = obj => {
	//초진예약/재진예약 색상 수정 후 대입
	flagSettingForm.value = false;

	storeSetting.settingData[0] = { ...storeSetting.settingData[0], ...obj };
};

const fnListStatus = () => {
	loadingStatus.value = true;
	storeOperationScheduleStatus
		.getOperationScheduleStatusList()
		.then(data => {
			listStatus.value = data;

			storeSetting.scheduleStatus = ref(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loadingStatus.value = false;
		});
};

const fnInsertStatusComplete = () => {
	flagSettingStatusForm.value = false;

	fnListStatus();
};

const fnUpdateStatus = val => {
	flagSettingStatusForm.value = true;

	setTimeout(() => {
		refSettingStatusForm.value.init(JSON.parse(val));
	}, 1);
};

let tempObjDeleteStatus = null;
const fnDeleteStatus = obj => {
	tempObjDeleteStatus = obj;

	confirmMessageStatus.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteStatusComplete = () => {
	loadingStatus.value = true;
	storeOperationScheduleStatus
		.deleteOperationScheduleStatus(tempObjDeleteStatus)
		.then(data => {
			if (data.status == '200') {
				fnInsertStatusComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingStatus.value = false;
		});

	confirmMessageStatus.value = '';
};

const fnStatusSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = listStatus.value[idx - 1];
	} else if (direction == 'down') {
		tempObj = listStatus.value[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ status_idx: obj.status_idx, sort: tempObj.sort });
	arrTemp.push({ status_idx: tempObj.status_idx, sort: obj.sort });

	loadingStatus.value = true;
	storeOperationScheduleStatus
		.updateOperationScheduleStatusSort({ arrStatus: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnInsertStatusComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingStatus.value = false;
		});
};

const fnListColor = () => {
	loadingColor.value = true;
	storeSetcolor
		.getSetcolorList()
		.then(data => {
			listColor.value = data;

			storeSetting.setcolor = ref(data);
		})
		.catch(error => {
			emit('alertMessage', '온닥서버가 정상적으로 동작하지 않습니다.<br> 잠시후 시도하시거나 고객센터로 문의하세요.');
		})
		.finally(() => {
			loadingColor.value = false;
		});
};

const fnInsertColorComplete = () => {
	flagSettingColorForm.value = false;

	fnListColor();
};

const fnUpdateColor = val => {
	flagSettingColorForm.value = true;

	setTimeout(() => {
		refSettingColorForm.value.init(JSON.parse(val));
	}, 1);
};

let tempObjDeleteColor = null;
const fnDeleteColor = obj => {
	tempObjDeleteColor = obj;

	confirmMessageColor.value = '정말로 삭제하시겠습니까?';
};

const fnDeleteColorComplete = () => {
	loadingColor.value = true;
	storeSetcolor
		.deleteSetcolor(tempObjDeleteColor)
		.then(data => {
			if (data.status == '200') {
				fnInsertColorComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingColor.value = false;
		});

	confirmMessageColor.value = '';
};

const fnColorSort = (direction, obj, idx) => {
	let tempObj = null;
	if (direction == 'up') {
		tempObj = listColor.value[idx - 1];
	} else if (direction == 'down') {
		tempObj = listColor.value[idx + 1];
	}

	let arrTemp = [];
	arrTemp.push({ setcolor_idx: obj.setcolor_idx, sort: tempObj.sort });
	arrTemp.push({ setcolor_idx: tempObj.setcolor_idx, sort: obj.sort });

	loadingColor.value = true;
	storeSetcolor
		.updateSetcolorSort({ arrColor: JSON.stringify(arrTemp) })
		.then(data => {
			if (data.status == '200') {
				fnInsertColorComplete();
			} else {
				emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
			}
		})
		.catch(error => {
			emit('alertMessage', '처리중 에러가 발생하였습니다. <br>잠시후 시도하세요');
		})
		.finally(() => {
			loadingColor.value = false;
		});
};

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="color-wrap">
		<section>
			<h2>초진/재진예약 색상관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap text-right">
						<SettingReserveColorForm
							ref="refSettingForm"
							v-if="flagSettingForm"
							@insertSettingComplete="insertSettingComplete"
							@modalClose="flagSettingForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>
					<div class="item-wrap">
						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="120px" />
									<col width="120px" />
									<col width="80px" />
								</colgroup>
								<thead>
									<tr>
										<th>상태명</th>
										<th>배경색상</th>
										<th>글씨색상</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr>
										<td>초진예약</td>
										<td>
											<span
												class="color"
												v-bind:style="{
													backgroundColor: storeSetting.settingData[0].status_first_background_color,
												}"
												>{{ storeSetting.settingData[0].status_first_background_color }}
											</span>
										</td>
										<td>
											<span
												class="color"
												v-bind:style="{
													backgroundColor: storeSetting.settingData[0].status_first_color,
												}"
												>{{ storeSetting.settingData[0].status_first_color }}
											</span>
										</td>
										<td>
											<button v-on:click="fnUpdateSetting('first')">
												<IconModify />
											</button>
										</td>
									</tr>
									<tr>
										<td>재진예약</td>
										<td>
											<span
												class="color"
												v-bind:style="{
													backgroundColor: storeSetting.settingData[0].status_re_background_color,
												}"
												>{{ storeSetting.settingData[0].status_re_background_color }}
											</span>
										</td>
										<td>
											<span
												class="color"
												v-bind:style="{
													backgroundColor: storeSetting.settingData[0].status_re_color,
												}"
												>{{ storeSetting.settingData[0].status_re_color }}
											</span>
										</td>
										<td>
											<button v-on:click="fnUpdateSetting('re')">
												<IconModify />
											</button>
										</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loadingStatus" />
			<ModalConfirm
				v-if="confirmMessageStatus"
				dynamicId="modalConfirm"
				:msg="confirmMessageStatus"
				@modalClose="confirmMessageStatus = ''"
				@exYes="fnDeleteStatusComplete"
			/>
		</section>

		<section>
			<h2>스케줄상태 관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap text-right">
						<button v-on:click="flagSettingStatusForm = true"><IconPlus /> 상태 추가</button>

						<SettingStatusForm
							ref="refSettingStatusForm"
							v-if="flagSettingStatusForm"
							@insertStatusComplete="fnInsertStatusComplete"
							@modalClose="flagSettingStatusForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>

					<div>
						• 예약취소 상태는 통계에 사용되어 삭제하실 수 없습니다.<br />
						• 예약취소 상태명 변경시에도 통계에는 예약취소로 사용됩니다.
					</div>

					<div class="item-wrap">
						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="120px" />
									<col width="120px" />
									<col width="80px" />
									<col width="100px" />
									<col width="100px" />
								</colgroup>
								<thead>
									<tr>
										<th>상태명</th>
										<th>배경색상</th>
										<th>글씨색상</th>
										<th>사용여부</th>
										<th>순서</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(status, index) in listStatus">
										<td>{{ status.name }}</td>
										<td>
											<span class="color" v-bind:style="{ backgroundColor: status.background_color }">{{
												status.background_color
											}}</span>
										</td>
										<td>
											<span class="color" v-bind:style="{ backgroundColor: status.color }">{{ status.color }}</span>
										</td>
										<td>{{ status.use_yn }}</td>
										<td>
											<button
												v-if="index != 0"
												v-bind:class="index != listStatus.length - 1 ? 'mr-5' : ''"
												v-on:click="fnStatusSort('up', status, index)"
											>
												<IconArrowUp />
											</button>
											<button v-if="index != listStatus.length - 1" v-on:click="fnStatusSort('down', status, index)">
												<IconArrowDown />
											</button>
										</td>
										<td>
											<button v-on:click="fnUpdateStatus(JSON.stringify(status))">
												<IconModify />
											</button>
											<button class="ml-10" v-if="!(status.status_idx == 1 || status.status_idx== 2)" v-on:click="fnDeleteStatus(status)">
												<IconTrash />
											</button>
										</td>
									</tr>
									<tr v-if="listStatus.length == 0">
										<td colspan="6">등록된 데이터가 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loadingStatus" />
			<ModalConfirm
				v-if="confirmMessageStatus"
				dynamicId="modalConfirm"
				:msg="confirmMessageStatus"
				@modalClose="confirmMessageStatus = ''"
				@exYes="fnDeleteStatusComplete"
			/>
		</section>

		<section>
			<h2>고객지정색 설정</h2>
			<div class="wrap">
				<div class="section-row flex">
					<div class="section-item flex-section">
						<label for="status_setcolor_use_yn">
							<input
								class="form-check-input"
								type="checkbox"
								value=""
								id="status_setcolor_use_yn"
								v-model="storeSetting.settingData[0].status_setcolor_use_yn"
								v-on:click="fnCheckClick($event)"
							/>
							고객지정색 사용여부
						</label>
					</div>
					<div class="section-item flex-section">
						<label for="status_setcolor_change_use_yn">
							<input
								class="form-check-input"
								type="checkbox"
								value=""
								id="status_setcolor_change_use_yn"
								v-model="storeSetting.settingData[0].status_setcolor_change_use_yn"
								v-on:click="fnCheckClick($event)"
							/>
							스케줄상태 변경시 고객지정색 사용여부
						</label>
					</div>
				</div>
			</div>
			<Loading v-if="loading" />
		</section>

		<section>
			<h2>고객지정색 관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap text-right">
						<button v-on:click="flagSettingColorForm = true"><IconPlus /> 상태 추가</button>

						<SettingColorForm
							ref="refSettingColorForm"
							v-if="flagSettingColorForm"
							@insertColorComplete="fnInsertColorComplete"
							@modalClose="flagSettingColorForm = false"
							@alertMessage="fnAlertMessage"
						/>
					</div>

					<div class="item-wrap">
						<div class="scroll-wrap">
							<table>
								<colgroup>
									<col width="*" />
									<col width="120px" />
									<col width="120px" />
									<col width="80px" />
									<col width="100px" />
									<col width="100px" />
								</colgroup>
								<thead>
									<tr>
										<th>상태명</th>
										<th>배경색상</th>
										<th>글씨색상</th>
										<th>사용여부</th>
										<th>순서</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(color, index) in listColor">
										<td>{{ color.name }}</td>
										<td>
											<span class="color" v-bind:style="{ backgroundColor: color.background_color }">{{
												color.background_color
											}}</span>
										</td>
										<td>
											<span class="color" v-bind:style="{ backgroundColor: color.color }">{{ color.color }}</span>
										</td>
										<td>{{ color.use_yn }}</td>
										<td>
											<button
												v-if="index != 0"
												v-bind:class="index != listColor.length - 1 ? 'mr-5' : ''"
												v-on:click="fnColorSort('up', color, index)"
											>
												<IconArrowUp />
											</button>
											<button v-if="index != listColor.length - 1" v-on:click="fnColorSort('down', color, index)">
												<IconArrowDown />
											</button>
										</td>
										<td>
											<button class="mr-5" v-on:click="fnUpdateColor(JSON.stringify(color))">
												<IconModify />
											</button>
											<button v-on:click="fnDeleteColor(color)"><IconTrash /></button>
										</td>
									</tr>
									<tr v-if="listColor.length == 0">
										<td colspan="6">등록된 데이터가 없습니다.</td>
									</tr>
								</tbody>
							</table>
						</div>
					</div>
				</div>
			</div>

			<Loading v-if="loadingColor" />
			<ModalConfirm
				v-if="confirmMessageColor"
				dynamicId="modalConfirm"
				:msg="confirmMessageColor"
				@modalClose="confirmMessageColor = ''"
				@exYes="fnDeleteColorComplete"
			/>
		</section>

		<br />
		<br />
		<br />
		<br />
		<br />
	</div>
</template>

<style scoped>
.color-wrap {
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
		width: 100%;
		padding: 20px 0;

		.flex-section {
			flex: 1 1 0;
		}
	}
}
</style>
