import PropTypes from "prop-types";
import { FiChevronLeft, FiChevronRight, FiCalendar } from "react-icons/fi";
import { motion } from "motion/react";
import { dayOffset, formatDay, isSameDay } from "../../utils/dates";
import { dayKey, weekDates } from "../../utils/agenda";
export default function WeekNavigator({ date, today, onSelect, plans }) {
  const current = date || today;
  const week = weekDates(current);
  const days = new Set(plans.map((p) => dayKey(p.jadwal)));
  const label = new Intl.DateTimeFormat("id-ID", {
    month: week[0].getMonth() === week[6].getMonth() ? "long" : "short",
    year: "numeric",
  }).formatRange(week[0], week[6]);
  return (
    <div className="week-area">
      <div className="week-controls">
        <label className="month-picker">
          <FiCalendar />
          {label}
          <input
            type="date"
            aria-label="Pilih tanggal"
            value={dayKey(current)}
            onClick={(e) => {
              if (e.currentTarget.showPicker) {
                e.preventDefault();
                e.currentTarget.showPicker();
              }
            }}
            onChange={(e) => onSelect(e.target.value)}
          />
        </label>
        <div className="pager">
          <button className="today-btn" onClick={() => onSelect(dayKey(today))}>
            Hari ini
          </button>
          <button
            className="icon-button"
            aria-label="Minggu sebelumnya"
            onClick={() => onSelect(dayKey(dayOffset(current, -7)))}
          >
            <FiChevronLeft />
          </button>
          <button
            className="icon-button"
            aria-label="Minggu berikutnya"
            onClick={() => onSelect(dayKey(dayOffset(current, 7)))}
          >
            <FiChevronRight />
          </button>
        </div>
      </div>
      <motion.div
        className="week-row"
        key={dayKey(week[0])}
        initial={{ opacity: 0.6, x: 4 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.2 }}
      >
        {week.map((day, i) => {
          const key = dayKey(day),
            chosen = !!date && isSameDay(date, day);
          return (
            <button
              key={key}
              className={"day" + (days.has(key) ? " has-plans" : "")}
              aria-label={
                formatDay(day) + (days.has(key) ? ", ada jadwal" : "")
              }
              aria-current={isSameDay(today, day) ? "date" : undefined}
              aria-pressed={chosen}
              onClick={() => onSelect(chosen ? "" : key)}
            >
              <span>
                {["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"][i]}
              </span>
              <strong>{day.getDate()}</strong>
            </button>
          );
        })}
      </motion.div>
    </div>
  );
}
WeekNavigator.propTypes = {
  date: PropTypes.instanceOf(Date),
  today: PropTypes.instanceOf(Date).isRequired,
  onSelect: PropTypes.func.isRequired,
  plans: PropTypes.array.isRequired,
};
