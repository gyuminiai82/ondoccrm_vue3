<script setup>
import { ref, onMounted, onUnmounted, inject } from 'vue';
import { doctorStore } from '@/stores/doctor';
import Loading from '../common/Loading.vue';
import ModalConfirm from '../common/ModalConfirm.vue';
import SettingDoctorForm from './SettingDoctorForm.vue';
import IconPlus from '@/components/icons/IconPlus.vue';
import IconTrash from '@/components/icons/IconTrash.vue';
import IconModify from '../icons/IconModify.vue';
import IconArrowUp from '../icons/IconArrowUp.vue';
import IconArrowDown from '../icons/IconArrowDown.vue';

const util = inject('util');

const storeDoctor = doctorStore();

const refSettingDoctorForm = ref();

const flagSettingDoctorForm = ref(false);

const list = ref([]);

const confirmMessage = ref('');
const loading = ref(false);

onMounted(() => {
	fnList();
});

const fnAlertMessage = value => {
	emit('alertMessage', value);
};

const fnInsertComplete = () => {
	flagSettingDoctorForm.value = false;

	fnList();
};

const fnUpdate = val => {
	flagSettingDoctorForm.value = true;

	setTimeout(() => {
		refSettingDoctorForm.value.init(JSON.parse(val));
	}, 1);
};

const fnList = () => {
	loading.value = true;
	storeDoctor.getList()
    .then(data => {

    })
    .finally(() => {
        loading.value = false
    })
};

const emit = defineEmits(['alertMessage']);
</script>

<template>
	<div class="doctor-wrap">
		<section>
			<h2>의사 관리</h2>
			<div class="wrap">
				<div class="section-column">
					<div class="btn-wrap">
						<div class="flex">
							<div class="flex-section"></div>
							<div class="flex-section text-right">
								<button v-on:click="flagSettingDoctorForm = true"><IconPlus /> 의사 추가</button>
							</div>
						</div>

						<SettingDoctorForm
							ref="refSettingDoctorForm"
							v-if="flagSettingDoctorForm"
							@insertComplete="fnInsertComplete"
							@modalClose="flagSettingDoctorForm = false"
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
										<th>면허번호</th>
										<th>의사성명</th>
										<th>전문의번호</th>
										<th>관리</th>
									</tr>
								</thead>
								<tbody>
									<tr v-for="(data, index) in storeDoctor.doctorList">
										<td>{{ data.bdt_license }}</td>
										<td>{{ data.bdt_docname }}</td>
										<td>{{ data.bdt_drno }}</td>
										<td>
											<button v-on:click="fnUpdate(JSON.stringify(data))">
												<IconModify />
											</button>
										</td>
									</tr>
									<tr v-if="storeDoctor.doctorList.length == 0">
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

		
	</div>
</template>

<style>
.doctor-wrap {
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
