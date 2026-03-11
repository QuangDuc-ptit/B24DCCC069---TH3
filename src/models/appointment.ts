import { useState } from 'react';

export interface Employee {
	id: string;
	name: string;
	phone: string;
	email: string;
	services: string[];
	maxClientsPerDay: number;
	workSchedule: WorkSchedule[];
}

export interface WorkSchedule {
	dayOfWeek: number;
	startTime: string;
	endTime: string;
}

export interface ServiceItem {
	id: string;
	name: string;
	price: number;
	duration: number;
	description: string;
}

export interface Booking {
	id: string;
	customerName: string;
	customerPhone: string;
	employeeId: string;
	serviceId: string;
	date: string;
	time: string;
	status: 'pending' | 'confirmed' | 'completed' | 'cancelled';
	note: string;
	createdAt: string;
}

export interface Review {
	id: string;
	bookingId: string;
	employeeId: string;
	serviceId: string;
	customerName: string;
	rating: number;
	comment: string;
	employeeReply: string;
	createdAt: string;
}

const STORAGE_KEYS = {
	EMPLOYEES: 'appointment_employees',
	SERVICES: 'appointment_services',
	BOOKINGS: 'appointment_bookings',
	REVIEWS: 'appointment_reviews',
};

const getFromStorage = <T>(key: string): T[] => {
	const data = localStorage.getItem(key);
	return data ? JSON.parse(data) : [];
};

const saveToStorage = <T>(key: string, data: T[]) => {
	localStorage.setItem(key, JSON.stringify(data));
};

const generateId = (): string => {
	return Date.now().toString(36) + Math.random().toString(36).substr(2);
};

export default () => {
	const [employees, setEmployees] = useState<Employee[]>([]);
	const [services, setServices] = useState<ServiceItem[]>([]);
	const [bookings, setBookings] = useState<Booking[]>([]);
	const [reviews, setReviews] = useState<Review[]>([]);
	const [visible, setVisible] = useState<boolean>(false);
	const [isEdit, setIsEdit] = useState<boolean>(false);
	const [row, setRow] = useState<any>();

	// Load data
	const loadEmployees = () => {
		setEmployees(getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES));
	};
	const loadServices = () => {
		setServices(getFromStorage<ServiceItem>(STORAGE_KEYS.SERVICES));
	};
	const loadBookings = () => {
		setBookings(getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS));
	};
	const loadReviews = () => {
		setReviews(getFromStorage<Review>(STORAGE_KEYS.REVIEWS));
	};

	// Employee CRUD
	const addEmployee = (emp: Omit<Employee, 'id'>) => {
		const list = getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES);
		const newEmp = { ...emp, id: generateId() };
		list.push(newEmp);
		saveToStorage(STORAGE_KEYS.EMPLOYEES, list);
		setEmployees(list);
	};
	const updateEmployee = (emp: Employee) => {
		const list = getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES);
		const idx = list.findIndex((e) => e.id === emp.id);
		if (idx !== -1) {
			list[idx] = emp;
			saveToStorage(STORAGE_KEYS.EMPLOYEES, list);
			setEmployees(list);
		}
	};
	const deleteEmployee = (id: string) => {
		const list = getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES).filter((e) => e.id !== id);
		saveToStorage(STORAGE_KEYS.EMPLOYEES, list);
		setEmployees(list);
	};

	// Service CRUD
	const addService = (svc: Omit<ServiceItem, 'id'>) => {
		const list = getFromStorage<ServiceItem>(STORAGE_KEYS.SERVICES);
		const newSvc = { ...svc, id: generateId() };
		list.push(newSvc);
		saveToStorage(STORAGE_KEYS.SERVICES, list);
		setServices(list);
	};
	const updateService = (svc: ServiceItem) => {
		const list = getFromStorage<ServiceItem>(STORAGE_KEYS.SERVICES);
		const idx = list.findIndex((s) => s.id === svc.id);
		if (idx !== -1) {
			list[idx] = svc;
			saveToStorage(STORAGE_KEYS.SERVICES, list);
			setServices(list);
		}
	};
	const deleteService = (id: string) => {
		const list = getFromStorage<ServiceItem>(STORAGE_KEYS.SERVICES).filter((s) => s.id !== id);
		saveToStorage(STORAGE_KEYS.SERVICES, list);
		setServices(list);
	};

	// Booking CRUD
	const checkConflict = (employeeId: string, date: string, time: string, excludeId?: string): boolean => {
		const list = getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS);
		const svcList = getFromStorage<ServiceItem>(STORAGE_KEYS.SERVICES);

		return list.some((b) => {
			if (b.id === excludeId) return false;
			if (b.employeeId !== employeeId || b.date !== date) return false;
			if (b.status === 'cancelled') return false;

			const svc = svcList.find((s) => s.id === b.serviceId);
			const duration = svc?.duration || 60;

			const existStart = parseInt(b.time.split(':')[0]) * 60 + parseInt(b.time.split(':')[1]);
			const existEnd = existStart + duration;
			const newStart = parseInt(time.split(':')[0]) * 60 + parseInt(time.split(':')[1]);

			const newSvc = svcList.find((s) => s.id === b.serviceId);
			const newDuration = newSvc?.duration || 60;
			const newEnd = newStart + newDuration;

			return newStart < existEnd && newEnd > existStart;
		});
	};

	const checkMaxClients = (employeeId: string, date: string, excludeId?: string): boolean => {
		const list = getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS);
		const empList = getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES);
		const emp = empList.find((e) => e.id === employeeId);
		if (!emp) return false;

		const count = list.filter(
			(b) => b.employeeId === employeeId && b.date === date && b.status !== 'cancelled' && b.id !== excludeId,
		).length;
		return count >= emp.maxClientsPerDay;
	};

	const checkWorkSchedule = (employeeId: string, date: string, time: string): boolean => {
		const empList = getFromStorage<Employee>(STORAGE_KEYS.EMPLOYEES);
		const emp = empList.find((e) => e.id === employeeId);
		if (!emp || !emp.workSchedule || emp.workSchedule.length === 0) return true;

		const dayOfWeek = new Date(date).getDay();
		const schedule = emp.workSchedule.find((ws) => ws.dayOfWeek === dayOfWeek);
		if (!schedule) return false;

		const timeMinutes = parseInt(time.split(':')[0]) * 60 + parseInt(time.split(':')[1]);
		const startMinutes =
			parseInt(schedule.startTime.split(':')[0]) * 60 + parseInt(schedule.startTime.split(':')[1]);
		const endMinutes =
			parseInt(schedule.endTime.split(':')[0]) * 60 + parseInt(schedule.endTime.split(':')[1]);

		return timeMinutes >= startMinutes && timeMinutes < endMinutes;
	};

	const addBooking = (booking: Omit<Booking, 'id' | 'createdAt'>): { success: boolean; message: string } => {
		if (!checkWorkSchedule(booking.employeeId, booking.date, booking.time)) {
			return { success: false, message: 'Nhan vien khong lam viec vao thoi gian nay!' };
		}
		if (checkMaxClients(booking.employeeId, booking.date)) {
			return { success: false, message: 'Nhan vien da dat so luong khach toi da trong ngay!' };
		}
		if (checkConflict(booking.employeeId, booking.date, booking.time)) {
			return { success: false, message: 'Lich hen bi trung! Vui long chon thoi gian khac.' };
		}

		const list = getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS);
		const newBooking = { ...booking, id: generateId(), createdAt: new Date().toISOString() };
		list.push(newBooking);
		saveToStorage(STORAGE_KEYS.BOOKINGS, list);
		setBookings(list);
		return { success: true, message: 'Dat lich thanh cong!' };
	};

	const updateBooking = (booking: Booking): { success: boolean; message: string } => {
		if (!checkWorkSchedule(booking.employeeId, booking.date, booking.time)) {
			return { success: false, message: 'Nhan vien khong lam viec vao thoi gian nay!' };
		}
		if (checkMaxClients(booking.employeeId, booking.date, booking.id)) {
			return { success: false, message: 'Nhan vien da dat so luong khach toi da trong ngay!' };
		}
		if (checkConflict(booking.employeeId, booking.date, booking.time, booking.id)) {
			return { success: false, message: 'Lich hen bi trung! Vui long chon thoi gian khac.' };
		}

		const list = getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS);
		const idx = list.findIndex((b) => b.id === booking.id);
		if (idx !== -1) {
			list[idx] = booking;
			saveToStorage(STORAGE_KEYS.BOOKINGS, list);
			setBookings(list);
		}
		return { success: true, message: 'Cap nhat lich hen thanh cong!' };
	};

	const updateBookingStatus = (id: string, status: Booking['status']) => {
		const list = getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS);
		const idx = list.findIndex((b) => b.id === id);
		if (idx !== -1) {
			list[idx].status = status;
			saveToStorage(STORAGE_KEYS.BOOKINGS, list);
			setBookings(list);
		}
	};

	const deleteBooking = (id: string) => {
		const list = getFromStorage<Booking>(STORAGE_KEYS.BOOKINGS).filter((b) => b.id !== id);
		saveToStorage(STORAGE_KEYS.BOOKINGS, list);
		setBookings(list);
	};

	// Review CRUD
	const addReview = (review: Omit<Review, 'id' | 'createdAt' | 'employeeReply'>) => {
		const list = getFromStorage<Review>(STORAGE_KEYS.REVIEWS);
		const newReview = { ...review, id: generateId(), employeeReply: '', createdAt: new Date().toISOString() };
		list.push(newReview);
		saveToStorage(STORAGE_KEYS.REVIEWS, list);
		setReviews(list);
	};

	const replyReview = (id: string, reply: string) => {
		const list = getFromStorage<Review>(STORAGE_KEYS.REVIEWS);
		const idx = list.findIndex((r) => r.id === id);
		if (idx !== -1) {
			list[idx].employeeReply = reply;
			saveToStorage(STORAGE_KEYS.REVIEWS, list);
			setReviews(list);
		}
	};

	const getEmployeeAverageRating = (employeeId: string): number => {
		const list = getFromStorage<Review>(STORAGE_KEYS.REVIEWS);
		const empReviews = list.filter((r) => r.employeeId === employeeId);
		if (empReviews.length === 0) return 0;
		const sum = empReviews.reduce((acc, r) => acc + r.rating, 0);
		return Math.round((sum / empReviews.length) * 10) / 10;
	};

	return {
		employees,
		services,
		bookings,
		reviews,
		visible,
		isEdit,
		row,
		setVisible,
		setIsEdit,
		setRow,
		loadEmployees,
		loadServices,
		loadBookings,
		loadReviews,
		addEmployee,
		updateEmployee,
		deleteEmployee,
		addService,
		updateService,
		deleteService,
		addBooking,
		updateBooking,
		updateBookingStatus,
		deleteBooking,
		checkConflict,
		checkMaxClients,
		checkWorkSchedule,
		addReview,
		replyReview,
		getEmployeeAverageRating,
	};
};
