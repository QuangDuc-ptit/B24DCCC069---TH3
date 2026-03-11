import MyDatePicker from '@/components/MyDatePicker';
import { Button, Form, Input, Select, TimePicker, message } from 'antd';
import moment from 'moment';
import { useEffect } from 'react';
import { useModel } from 'umi';

const BookingForm = () => {
	const {
		row,
		isEdit,
		setVisible,
		addBooking,
		updateBooking,
		loadBookings,
		employees,
		services,
		loadEmployees,
		loadServices,
	} = useModel('appointment');
	const [form] = Form.useForm();

	useEffect(() => {
		loadEmployees();
		loadServices();
		if (isEdit && row) {
			form.setFieldsValue({
				customerName: row.customerName,
				customerPhone: row.customerPhone,
				employeeId: row.employeeId,
				serviceId: row.serviceId,
				date: row.date,
				time: moment(row.time, 'HH:mm'),
				note: row.note,
			});
		}
	}, []);

	const selectedEmployeeId = Form.useWatch('employeeId', form);
	const selectedEmployee = employees.find((e) => e.id === selectedEmployeeId);
	const availableServices = selectedEmployee
		? services.filter((s) => selectedEmployee.services?.includes(s.id))
		: services;

	const onFinish = (values: any) => {
		const bookingData = {
			...values,
			time: values.time.format('HH:mm'),
			status: isEdit && row ? row.status : 'pending',
		};

		if (isEdit && row) {
			const result = updateBooking({ ...bookingData, id: row.id, createdAt: row.createdAt });
			if (!result.success) {
				message.error(result.message);
				return;
			}
			message.success(result.message);
		} else {
			const result = addBooking(bookingData);
			if (!result.success) {
				message.error(result.message);
				return;
			}
			message.success(result.message);
		}
		setVisible(false);
		loadBookings();
	};

	return (
		<Form form={form} layout='vertical' onFinish={onFinish}>
			<Form.Item
				label='Tên khách hàng'
				name='customerName'
				rules={[{ required: true, message: 'Vui lòng nhập tên khách hàng!' }]}
			>
				<Input placeholder='Nhập tên khách hàng' />
			</Form.Item>

			<Form.Item
				label='Số điện thoại'
				name='customerPhone'
				rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
			>
				<Input placeholder='Nhập số điện thoại khách hàng' />
			</Form.Item>

			<Form.Item
				label='Nhân viên phục vụ'
				name='employeeId'
				rules={[{ required: true, message: 'Vui lòng chọn nhân viên!' }]}
			>
				<Select
					placeholder='Chọn nhân viên'
					options={employees.map((e) => ({ value: e.id, label: e.name }))}
					onChange={() => form.setFieldsValue({ serviceId: undefined })}
				/>
			</Form.Item>

			<Form.Item
				label='Dịch vụ'
				name='serviceId'
				rules={[{ required: true, message: 'Vui lòng chọn dịch vụ!' }]}
			>
				<Select
					placeholder='Chọn dịch vụ'
					options={availableServices.map((s) => ({
						value: s.id,
						label: `${s.name} - ${new Intl.NumberFormat('vi-VN').format(s.price)} VND (${s.duration} phút)`,
					}))}
				/>
			</Form.Item>

			<Form.Item
				label='Ngày hẹn'
				name='date'
				rules={[{ required: true, message: 'Vui lòng chọn ngày!' }]}
			>
				<MyDatePicker
					format='DD/MM/YYYY'
					saveFormat='YYYY-MM-DD'
					disabledDate={(cur: any) => {
						return moment(cur).isBefore(moment().startOf('day'));
					}}
				/>
			</Form.Item>

			<Form.Item
				label='Giờ hẹn'
				name='time'
				rules={[{ required: true, message: 'Vui lòng chọn giờ!' }]}
			>
				<TimePicker format='HH:mm' minuteStep={15} style={{ width: '100%' }} />
			</Form.Item>

			<Form.Item label='Ghi chú' name='note'>
				<Input.TextArea rows={3} placeholder='Nhập ghi chú (nếu có)' />
			</Form.Item>

			<div className='form-footer'>
				<Button htmlType='submit' type='primary'>
					{isEdit ? 'Cập nhật' : 'Đặt lịch'}
				</Button>
				<Button onClick={() => setVisible(false)} style={{ marginLeft: 8 }}>
					Hủy
				</Button>
			</div>
		</Form>
	);
};

export default BookingForm;
