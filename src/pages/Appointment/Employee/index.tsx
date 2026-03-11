import { type Employee } from '@/models/appointment';
import { Button, Modal, Popconfirm, Rate, Space, Table, Tag, message } from 'antd';
import { useEffect } from 'react';
import { useModel } from 'umi';
import EmployeeForm from './Form';
import '../index.less';

const DAY_NAMES: Record<number, string> = {
	0: 'CN',
	1: 'T2',
	2: 'T3',
	3: 'T4',
	4: 'T5',
	5: 'T6',
	6: 'T7',
};

const EmployeePage = () => {
	const {
		employees,
		loadEmployees,
		deleteEmployee,
		visible,
		setVisible,
		isEdit,
		setIsEdit,
		setRow,
		getEmployeeAverageRating,
		services,
		loadServices,
	} = useModel('appointment');

	useEffect(() => {
		loadEmployees();
		loadServices();
	}, []);

	const columns = [
		{
			title: 'Tên nhân viên',
			dataIndex: 'name',
			key: 'name',
			width: 160,
		},
		{
			title: 'Số điện thoại',
			dataIndex: 'phone',
			key: 'phone',
			width: 130,
		},
		{
			title: 'Email',
			dataIndex: 'email',
			key: 'email',
			width: 180,
		},
		{
			title: 'Dịch vụ phụ trách',
			dataIndex: 'services',
			key: 'services',
			width: 200,
			render: (serviceIds: string[]) => {
				return (
					<>
						{serviceIds?.map((sId) => {
							const svc = services.find((s) => s.id === sId);
							return svc ? (
								<Tag color='blue' key={sId}>
									{svc.name}
								</Tag>
							) : null;
						})}
					</>
				);
			},
		},
		{
			title: 'Số khách tối đa/ngày',
			dataIndex: 'maxClientsPerDay',
			key: 'maxClientsPerDay',
			width: 150,
			align: 'center' as const,
		},
		{
			title: 'Lịch làm việc',
			dataIndex: 'workSchedule',
			key: 'workSchedule',
			width: 250,
			render: (schedule: Employee['workSchedule']) => {
				if (!schedule || schedule.length === 0) return '-';
				return (
					<>
						{schedule.map((ws, idx) => (
							<Tag key={idx} color='green'>
								{DAY_NAMES[ws.dayOfWeek]}: {ws.startTime} - {ws.endTime}
							</Tag>
						))}
					</>
				);
			},
		},
		{
			title: 'Đánh giá TB',
			key: 'rating',
			width: 150,
			render: (record: Employee) => {
				const avg = getEmployeeAverageRating(record.id);
				return avg > 0 ? (
					<Space>
						<Rate disabled value={avg} allowHalf />
						<span>({avg})</span>
					</Space>
				) : (
					'Chưa có'
				);
			},
		},
		{
			title: 'Thao tác',
			key: 'action',
			width: 180,
			align: 'center' as const,
			render: (record: Employee) => (
				<Space>
					<Button
						className='action-btn'
						onClick={() => {
							setRow(record);
							setIsEdit(true);
							setVisible(true);
						}}
					>
						Sửa
					</Button>
					<Popconfirm
						title='Bạn có chắc muốn xóa nhân viên này?'
						onConfirm={() => {
							deleteEmployee(record.id);
							message.success('Xóa nhân viên thành công!');
						}}
						okText='Xóa'
						cancelText='Hủy'
					>
						<Button className='action-btn'>Xóa</Button>
					</Popconfirm>
				</Space>
			),
		},
	];

	return (
		<div>
			<Button
				type='primary'
				style={{ marginBottom: 16 }}
				onClick={() => {
					setRow(undefined);
					setIsEdit(false);
					setVisible(true);
				}}
			>
				Thêm nhân viên
			</Button>

			<Table dataSource={employees} columns={columns} rowKey='id' bordered scroll={{ x: 1200 }} />

			<Modal
				destroyOnClose
				footer={false}
				title={isEdit ? 'Sửa nhân viên' : 'Thêm nhân viên'}
				visible={visible}
				onCancel={() => setVisible(false)}
				width={700}
			>
				<EmployeeForm />
			</Modal>
		</div>
	);
};

export default EmployeePage;
