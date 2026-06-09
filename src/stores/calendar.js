import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { commonStore } from '@/stores/common'
import dayjs from "dayjs"
import { mande } from 'mande'
import "dayjs/locale/ko";

const storeCommon = commonStore()

const api = mande('https://on-doc.kr/ondoccrm_api')

export const calendarStore = defineStore('calendar', () => {
  const now = ref(dayjs().locale('ko'))
  const daysInMonth = ref(0)
  const firstDayPos = ref(0)
  const prevCalLastDayNum = ref(0)
  const dayWeekFirst = ref()
  const val= ref(['0%', '14.29%', '28.57%', '42.86%', '57.15%', '71.44%', '85.73%'])

  setCalendarInfo()

  function resetCalendar() {
    now.value = dayjs().locale('ko')
    setCalendarInfo()
  }

  //day
  function calDayPrev() {
    now.value = now.value.subtract(1, 'day')
    setCalendarInfo()
  }
  function calDayNext() {
    now.value = now.value.add(1, 'day')
    setCalendarInfo()
  }

  //week
  function calWeekPrev() {
    now.value = now.value.subtract(1, 'week')
    setCalendarInfo()
  }
  function calWeekNext() {
    now.value = now.value.add(1, 'week')
    setCalendarInfo()
  }

  //month
  function calMonthPrev() {
    now.value = now.value.subtract(1, 'month')
    setCalendarInfo()
  }
  function calMonthNext() {
    now.value = now.value.add(1, 'month')
    setCalendarInfo()
  }
  
  function setCalendarInfo() {
    daysInMonth.value = now.value.daysInMonth()

    //let tempDay = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
    let tempDay = ['일', '월', '화', '수', '목', '금', '토']
    let firstDay = now.value.startOf('month').format('ddd')

    tempDay.forEach(function(val, index) {
			if(firstDay === val) firstDayPos.value = index
		})

    prevCalLastDayNum.value = now.value.subtract(1, 'month').daysInMonth()

    dayWeekFirst.value = now.value.subtract(now.value.format('d'), 'day')
  }

  //공공데이터포털 api
  //대전 화제 이후 막음(됐다 안됐다 반복해여 사용 안함)
  async function getHoliday(obj) {
      return this.holidayData = await api.get('/calendarHolidayApi.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort, ...obj}})
  }

  //사용안함
  async function getAnniversary(obj) {
      return this.anniversaryData = await api.get('/calendarAnniversaryApi.php', { query: { hospital: storeCommon.hospital.hospitalIp+":"+storeCommon.hospital.hospitalPort, ...obj}})
  }

  return { now, daysInMonth, firstDayPos, prevCalLastDayNum, dayWeekFirst, val, resetCalendar, calMonthPrev, calMonthNext, calWeekPrev, calWeekNext, calDayPrev, calDayNext, setCalendarInfo, getHoliday, getAnniversary }
})