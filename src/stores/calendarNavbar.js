import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import dayjs from "dayjs"

export const calendarNavbarStore = defineStore('calendarNavbar', () => {
  const now = ref(dayjs().locale('ko'))
  const daysInMonth = ref(0)
  const firstDayPos = ref(0)
  const prevCalLastDayNum = ref(0)

  setCalendarInfo()

  function resetCalendar() {
    now.value = dayjs().locale('ko')
    setCalendarInfo()
  }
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

    let tempDay = ['일', '월', '화', '수', '목', '금', '토']
    let firstDay = now.value.startOf('month').format('ddd')

    tempDay.forEach(function(val, index) {
			if(firstDay === val) firstDayPos.value = index
		})

    prevCalLastDayNum.value = now.value.subtract(1, 'month').daysInMonth()
  }

  return { now, daysInMonth, firstDayPos, prevCalLastDayNum, resetCalendar, calMonthPrev, calMonthNext, setCalendarInfo }
})