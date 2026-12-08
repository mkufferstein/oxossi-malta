export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  date: Date;
  location?: string;
  type?: string;
  color?: string;
}

export interface CalendarProps {
  events: CalendarEvent[];
  initialMonth?: Date;
  locale?: string;
}
