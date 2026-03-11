import ColumnChart from '@/components/Chart/ColumnChart';
import DonutChart from '@/components/Chart/DonutChart';
import { Card, Col, DatePicker, Row, Statistic, Table, Tag } from 'antd';
import moment from 'moment';
import { useEffect, useMemo, useState } from 'react';
import { useModel } from 'umi';

const StatisticsPage = () => {
	const { bookings, loadBookings, employees, loadEmployees, services, loadServices } =
		useModel('appointment');

	const [selectedMonth, setSelectedMonth] = useState<moment.Moment>(moment());

	useEffect(() => {
		loadBookings();
		loadEmployees();
		loadServices();
	}, []);

	const monthBookings = useMemo(() => {
		return bookings.filter((b) => {
			const bDate = moment(b.date);
			return (
				bDate.month() === selectedMonth.month() &&
				bDate.year() === selectedMonth.year() &&
				b.status !== 'cancelled'
			);
		});
	}, [bookings, selectedMonth]);

	const dailyStats = useMemo(() => {
		const daysInMonth = selectedMonth.daysInMonth();
		const days: string[] = [];
		const counts: number[] = [];

		for (let d = 1; d <= daysInMonth; d++) {
			const dateStr = selectedMonth.clone().date(d).format('YYYY-MM-DD');
			const dayLabel = d.toString();
			days.push(dayLabel);
			counts.push(monthBookings.filter((b) => b.date === dateStr).length);
		}
		return { days, counts };
	}, [monthBookings, selectedMonth]);

	const serviceRevenueStats = useMemo(() => {
		const map: Record<string, number> = {};
		monthBookings
			.filter((b) => b.status === 'completed')
			.forEach((b) => {
				const svc = services.find((s) => s.id === b.serviceId);
				if (svc) {
					map[svc.name] = (map[svc.name] || 0) + svc.price;
				}
			});
		return {
			labels: Object.keys(map),
			values: Object.values(map),
		};
	}, [monthBookings, services]);

	const employeeRevenueStats = useMemo(() => {
		const map: Record<string, number> = {};
		monthBookings
			.filter((b) => b.status === 'completed')
			.forEach((b) => {
				const emp = employees.find((e) => e.id === b.employeeId);
				const svc = services.find((s) => s.id === b.serviceId);
				if (emp && svc) {
					map[emp.name] = (map[emp.name] || 0) + svc.price;
				}
			});
		return {
			labels: Object.keys(map),
			values: Object.values(map),
		};
	}, [monthBookings, employees, services]);

	const statusStats = useMemo(() => {
		const allMonth = bookings.filter((b) => {
			const bDate = moment(b.date);
			return bDate.month() === selectedMonth.month() && bDate.year() === selectedMonth.year();
		});
		return {
			total: allMonth.length,
			pending: allMonth.filter((b) => b.status === 'pending').length,
			confirmed: allMonth.filter((b) => b.status === 'confirmed').length,
			completed: allMonth.filter((b) => b.status === 'completed').length,
			cancelled: allMonth.filter((b) => b.status === 'cancelled').length,
		};
	}, [bookings, selectedMonth]);

	const totalRevenue = useMemo(() => {
		return monthBookings
			.filter((b) => b.status === 'completed')
			.reduce((sum, b) => {
				const svc = services.find((s) => s.id === b.serviceId);
				return sum + (svc?.price || 0);
			}, 0);
	}, [monthBookings, services]);

	const formatCurrency = (value: number) => {
		return new Intl.NumberFormat('vi-VN').format(value) + ' VND';
	};

	const employeeDetailData = useMemo(() => {
		return employees.map((emp) => {
			const empBookings = monthBookings.filter((b) => b.employeeId === emp.id);
			const completedBookings = empBookings.filter((b) => b.status === 'completed');
			const revenue = completedBookings.reduce((sum, b) => {
				const svc = services.find((s) => s.id === b.serviceId);
				return sum + (svc?.price || 0);
			}, 0);
			return {
				key: emp.id,
				name: emp.name,
				totalBookings: empBookings.length,
				completed: completedBookings.length,
				cancelled: empBookings.filter((b) => b.status === 'cancelled').length,
				revenue,
			};
		});
	}, [employees, monthBookings, services]);

	const employeeColumns = [
		{ title: 'Nhân viên', dataIndex: 'name', key: 'name' },
		{
			title: 'Tổng lịch hẹn',
			dataIndex: 'totalBookings',
			key: 'totalBookings',
			align: 'center' as const,
		},
		{
			title: 'Hoàn thành',
			dataIndex: 'completed',
			key: 'completed',
			align: 'center' as const,
			render: (v: number) => <Tag color='green'>{v}</Tag>,
		},
		{
			title: 'Đã hủy',
			dataIndex: 'cancelled',
			key: 'cancelled',
			align: 'center' as const,
			render: (v: number) => <Tag color='red'>{v}</Tag>,
		},
		{
			title: 'Doanh thu',
			dataIndex: 'revenue',
			key: 'revenue',
			align: 'right' as const,
			render: (v: number) => formatCurrency(v),
		},
	];

	return (
		<div>
			<div style={{ marginBottom: 16 }}>
				<span style={{ marginRight: 8 }}>Chọn tháng:</span>
				<DatePicker
					picker='month'
					value={selectedMonth}
					onChange={(val) => val && setSelectedMonth(val)}
					format='MM/YYYY'
					allowClear={false}
				/>
			</div>

			<Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
				<Col xs={12} sm={8} md={6} lg={4}>
					<Card>
						<Statistic title='Tổng lịch hẹn' value={statusStats.total} />
					</Card>
				</Col>
				<Col xs={12} sm={8} md={6} lg={4}>
					<Card>
						<Statistic title='Chờ duyệt' value={statusStats.pending} valueStyle={{ color: '#fa8c16' }} />
					</Card>
				</Col>
				<Col xs={12} sm={8} md={6} lg={4}>
					<Card>
						<Statistic title='Xác nhận' value={statusStats.confirmed} valueStyle={{ color: '#1890ff' }} />
					</Card>
				</Col>
				<Col xs={12} sm={8} md={6} lg={4}>
					<Card>
						<Statistic title='Hoàn thành' value={statusStats.completed} valueStyle={{ color: '#52c41a' }} />
					</Card>
				</Col>
				<Col xs={12} sm={8} md={6} lg={4}>
					<Card>
						<Statistic title='Đã hủy' value={statusStats.cancelled} valueStyle={{ color: '#ff4d4f' }} />
					</Card>
				</Col>
				<Col xs={12} sm={8} md={6} lg={4}>
					<Card>
						<Statistic
							title='Tổng doanh thu'
							value={totalRevenue}
							suffix='VND'
							valueStyle={{ color: '#52c41a' }}
						/>
					</Card>
				</Col>
			</Row>

			<Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
				<Col xs={24} lg={14}>
					<Card title='Lịch hẹn theo ngày'>
						<ColumnChart
							xAxis={dailyStats.days}
							yAxis={[dailyStats.counts]}
							yLabel={['Số lịch hẹn']}
							formatY={(val) => val.toString()}
							colors={['#1890ff']}
						/>
					</Card>
				</Col>
				<Col xs={24} lg={10}>
					<Card title='Doanh thu theo dịch vụ'>
						{serviceRevenueStats.labels.length > 0 ? (
							<DonutChart
								xAxis={serviceRevenueStats.labels}
								yAxis={[serviceRevenueStats.values]}
								yLabel={['Doanh thu']}
								showTotal
								colors={['#1890ff', '#52c41a', '#fa8c16', '#ff4d4f', '#722ed1', '#13c2c2']}
							/>
						) : (
							<div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
								Chưa có dữ liệu
							</div>
						)}
					</Card>
				</Col>
			</Row>

			<Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
				<Col xs={24} lg={14}>
					<Card title='Doanh thu theo nhân viên'>
						{employeeRevenueStats.labels.length > 0 ? (
							<ColumnChart
								xAxis={employeeRevenueStats.labels}
								yAxis={[employeeRevenueStats.values]}
								yLabel={['Doanh thu']}
								colors={['#52c41a']}
							/>
						) : (
							<div style={{ textAlign: 'center', padding: 40, color: '#999' }}>
								Chưa có dữ liệu
							</div>
						)}
					</Card>
				</Col>
				<Col xs={24} lg={10}>
					<Card title='Chi tiết theo nhân viên'>
						<Table
							dataSource={employeeDetailData}
							columns={employeeColumns}
							pagination={false}
							size='small'
							bordered
						/>
					</Card>
				</Col>
			</Row>
		</div>
	);
};

export default StatisticsPage;
