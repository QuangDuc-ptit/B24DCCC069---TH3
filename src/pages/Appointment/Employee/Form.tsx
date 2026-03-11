import { Button, Form, Input, InputNumber, Select, Space, TimePicker, message } from 'antd';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useModel } from 'umi';

const DAY_OPTIONS = [
	{ value: 1, label: 'Thứ 2' },
	{ value: 2, label: 'Thứ 3' },
	{ value: 3, label: 'Thứ 4' },
	{ value: 4, label: 'Thứ 5' },
	{ value: 5, label: 'Thứ 6' },
	{ value: 6, label: 'Thứ 7' },
	{ value: 0, label: 'Chủ Nhật' },
];

const EmployeeForm = () => {
	const { row, isEdit, setVisible, addEmployee, updateEmployee, loadEmployees, services, loadServices } =
		useModel('appointment');
	const [form] = Form.useForm();
	const [scheduleList, setScheduleList] = useState<any[]>([{ dayOfWeek: 1, startTime: '09:00', endTime: '17:00' }]);

	useEffect(() => {
		loadServices();
		if (isEdit && row) {
			form.setFieldsValue({
				name: row.name,
				phone: row.phone,
				email: row.email,
				services: row.services,
				maxClientsPerDay: row.maxClientsPerDay,
			});
			if (row.workSchedule && row.workSchedule.length > 0) {
				setScheduleList(row.workSchedule);
			}
		}
	}, []);

	const handleAddSchedule = () => {
		setScheduleList([...scheduleList, { dayOfWeek: 1, startTime: '09:00', endTime: '17:00' }]);
	};

	const handleRemoveSchedule = (index: number) => {
		const newList = scheduleList.filter((_, i) => i !== index);
		setScheduleList(newList);
	};

	const handleScheduleChange = (index: number, field: string, value: any) => {
		const newList = [...scheduleList];
		newList[index] = { ...newList[index], [field]: value };
		setScheduleList(newList);
	};

	const onFinish = (values: any) => {
		const employeeData = {
			...values,
			workSchedule: scheduleList,
		};

		if (isEdit && row) {
			updateEmployee({ ...employeeData, id: row.id });
			message.success('Cập nhật nhân viên thành công!');
		} else {
			addEmployee(employeeData);
			message.success('Thêm nhân viên thành công!');
		}
		setVisible(false);
		loadEmployees();
	};

	return (
		<Form form={form} layout='vertical' onFinish={onFinish}>
			<Form.Item label='Tên nhân viên' name='name' rules={[{ required: true, message: 'Vui lòng nhập tên!' }]}>
				<Input placeholder='Nhập tên nhân viên' />
			</Form.Item>

			<Form.Item
				label='Số điện thoại'
				name='phone'
				rules={[{ required: true, message: 'Vui lòng nhập số điện thoại!' }]}
			>
				<Input placeholder='Nhập số điện thoại' />
			</Form.Item>

			<Form.Item label='Email' name='email' rules={[{ type: 'email', message: 'Email không hợp lệ!' }]}>
				<Input placeholder='Nhập email' />
			</Form.Item>

			<Form.Item label='Dịch vụ phụ trách' name='services'>
				<Select mode='multiple' placeholder='Chọn dịch vụ' options={services.map((s) => ({ value: s.id, label: s.name }))} />
			</Form.Item>

			<Form.Item
				label='Số khách tối đa/ngày'
				name='maxClientsPerDay'
				rules={[{ required: true, message: 'Vui lòng nhập số khách tối đa!' }]}
			>
				<InputNumber min={1} max={50} style={{ width: '100%' }} placeholder='Nhập số khách tối đa' />
			</Form.Item>

			<div style={{ marginBottom: 16 }}>
				<div style={{ fontWeight: 600, marginBottom: 8 }}>Lịch làm việc:</div>
				{scheduleList.map((schedule, index) => (
					<Space key={index} style={{ display: 'flex', marginBottom: 8 }} align='center'>
						<Select
							style={{ width: 120 }}
							value={schedule.dayOfWeek}
							onChange={(val) => handleScheduleChange(index, 'dayOfWeek', val)}
							options={DAY_OPTIONS}
						/>
						<TimePicker
							format='HH:mm'
							value={moment(schedule.startTime, 'HH:mm')}
							onChange={(_, timeStr) => handleScheduleChange(index, 'startTime', timeStr)}
						/>
						<span>-</span>
						<TimePicker
							format='HH:mm'
							value={moment(schedule.endTime, 'HH:mm')}
							onChange={(_, timeStr) => handleScheduleChange(index, 'endTime', timeStr)}
						/>
						{scheduleList.length > 1 && (
							<Button danger size='small' onClick={() => handleRemoveSchedule(index)}>
								Xóa
							</Button>
						)}
					</Space>
				))}
				<Button type='dashed' onClick={handleAddSchedule} style={{ width: '100%' }}>
					Thêm lịch làm việc
				</Button>
			</div>

			<div className='form-footer'>
				<Button htmlType='submit' type='primary'>
					{isEdit ? 'Cập nhật' : 'Thêm mới'}
				</Button>
				<Button onClick={() => setVisible(false)} style={{ marginLeft: 8 }}>
					Hủy
				</Button>
			</div>
		</Form>
	);
};

export default EmployeeForm;
