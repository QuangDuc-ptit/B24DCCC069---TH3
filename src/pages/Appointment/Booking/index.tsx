import { type Booking } from '@/models/appointment';
import { Button, DatePicker, Modal, Popconfirm, Select, Space, Table, Tag, message } from 'antd';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useModel } from 'umi';
import BookingForm from './Form';
import '../index.less';

const STATUS_MAP: Record<string, { color: string; label: string }> = {
	pending: { color: 'orange', label: 'Chờ duyệt' },
	confirmed: { color: 'blue', label: 'Xác nhận' },
	completed: { color: 'green', label: 'Hoàn thành' },
	cancelled: { color: 'red', label: 'Hủy' },
};

const BookingPage = () => {
	const {
		bookings,
		loadBookings,
		deleteBooking,
		updateBookingStatus,
		visible,
		setVisible,
		isEdit,
		setIsEdit,
		setRow,
		employees,
		services,
		loadEmployees,
		loadServices,
	} = useModel('appointment');

	const [filterDate, setFilterDate] = useState<string>('');
	const [filterStatus, setFilterStatus] = useState<string>('');
	const [filterEmployee, setFilterEmployee] = useState<string>('');

	useEffect(() => {
		loadBookings();
		loadEmployees();
		loadServices();
	}, []);

	const filteredBookings = bookings.filter((b) => {
		if (filterDate && b.date !== filterDate) return false;
		if (filterStatus && b.status !== filterStatus) return false;
		if (filterEmployee && b.employeeId !== filterEmployee) return false;
		return true;
	});

	const columns = [
		{
			title: 'Khách hàng',
			dataIndex: 'customerName',
			key: 'customerName',
			width: 150,
		},
		{
			title: 'SĐT khách',
			dataIndex: 'customerPhone',
			key: 'customerPhone',
			width: 120,
		},
		{
			title: 'Nhân viên',
			dataIndex: 'employeeId',
			key: 'employeeId',
			width: 150,
			render: (empId: string) => {
				const emp = employees.find((e) => e.id === empId);
				return emp?.name || '-';
			},
		},
		{
			title: 'Dịch vụ',
			dataIndex: 'serviceId',
			key: 'serviceId',
			width: 150,
			render: (svcId: string) => {
				const svc = services.find((s) => s.id === svcId);
				return svc ? <Tag color='blue'>{svc.name}</Tag> : '-';
			},
		},
		{
			title: 'Ngày hẹn',
			dataIndex: 'date',
			key: 'date',
			width: 120,
			render: (date: string) => moment(date).format('DD/MM/YYYY'),
		},
		{
			title: 'Giờ hẹn',
			dataIndex: 'time',
			key: 'time',
			width: 80,
			align: 'center' as const,
		},
		{
			title: 'Trạng thái',
			dataIndex: 'status',
			key: 'status',
			width: 130,
			align: 'center' as const,
			render: (status: string) => {
				const s = STATUS_MAP[status];
				return s ? <Tag color={s.color}>{s.label}</Tag> : status;
			},
		},
		{
			title: 'Ghi chú',
			dataIndex: 'note',
			key: 'note',
			width: 150,
			ellipsis: true,
		},
		{
			title: 'Thao tác',
			key: 'action',
			width: 350,
			render: (record: Booking) => (
				<Space wrap>
					{record.status === 'pending' && (
						<Button
							type='primary'
							size='small'
							onClick={() => {
								updateBookingStatus(record.id, 'confirmed');
								message.success('Đã xác nhận lịch hẹn!');
								loadBookings();
							}}
						>
							Xác nhận
						</Button>
					)}
					{record.status === 'confirmed' && (
						<Button
							size='small'
							style={{ backgroundColor: '#52c41a', color: '#fff', borderColor: '#52c41a' }}
							onClick={() => {
								updateBookingStatus(record.id, 'completed');
								message.success('Đã hoàn thành lịch hẹn!');
								loadBookings();
							}}
						>
							Hoàn thành
						</Button>
					)}
					{(record.status === 'pending' || record.status === 'confirmed') && (
						<Popconfirm
							title='Bạn có chắc muốn hủy lịch hẹn này?'
							onConfirm={() => {
								updateBookingStatus(record.id, 'cancelled');
								message.success('Đã hủy lịch hẹn!');
								loadBookings();
							}}
							okText='Hủy lịch'
							cancelText='Không'
						>
							<Button className='action-btn' size='small'>
								Hủy
							</Button>
						</Popconfirm>
					)}
					<Button
						className='action-btn'
						size='small'
						onClick={() => {
							setRow(record);
							setIsEdit(true);
							setVisible(true);
						}}
					>
						Sửa
					</Button>
					<Popconfirm
						title='Bạn có chắc muốn xóa lịch hẹn này?'
						onConfirm={() => {
							deleteBooking(record.id);
							message.success('Xóa lịch hẹn thành công!');
						}}
						okText='Xóa'
						cancelText='Hủy'
					>
						<Button className='action-btn' size='small'>
							Xóa
						</Button>
					</Popconfirm>
				</Space>
			),
		},
	];

	return (
		<div>
			<Space style={{ marginBottom: 16 }} wrap>
				<Button
					type='primary'
					onClick={() => {
						setRow(undefined);
						setIsEdit(false);
						setVisible(true);
					}}
				>
					Đặt lịch hẹn
				</Button>
				<DatePicker
					placeholder='Lọc theo ngày'
					format='DD/MM/YYYY'
					onChange={(date) => setFilterDate(date ? date.format('YYYY-MM-DD') : '')}
					allowClear
				/>
				<Select
					placeholder='Lọc trạng thái'
					style={{ width: 150 }}
					allowClear
					onChange={(val) => setFilterStatus(val || '')}
					options={Object.entries(STATUS_MAP).map(([key, val]) => ({ value: key, label: val.label }))}
				/>
				<Select
					placeholder='Lọc nhân viên'
					style={{ width: 180 }}
					allowClear
					onChange={(val) => setFilterEmployee(val || '')}
					options={employees.map((e) => ({ value: e.id, label: e.name }))}
				/>
			</Space>

			<Table dataSource={filteredBookings} columns={columns} rowKey='id' bordered scroll={{ x: 1400 }} />

			<Modal
				destroyOnClose
				footer={false}
				title={isEdit ? 'Sửa lịch hẹn' : 'Đặt lịch hẹn mới'}
				visible={visible}
				onCancel={() => setVisible(false)}
				width={600}
			>
				<BookingForm />
			</Modal>
		</div>
	);
};

export default BookingPage;
