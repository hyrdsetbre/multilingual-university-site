import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from '@/i18n/I18nContext';
import { CheckCircle, XCircle, Clock, User, GraduationCap, BookOpen, Calendar, MapPin, Mail, Phone, Globe } from 'lucide-react';

interface Student {
  id: string;
  fullName: string;
  studentId: string;
  gender: string;
  nationality: string;
  dateOfBirth: string;
  passportNo: string;
  dateOfAdmission: string;
  dateOfIssue: string;
  college: string;
  school: string;
  program: string;
  duration: string;
  programYear: string;
  status: string;
  verificationCode: string;
  courses: Array<{
    courseCode: string;
    courseTitle: string;
    credits: number;
    grade: string;
    semester: string;
    status: string;
  }>;
  enrollmentRecords: Array<{
    date: string;
    item: string;
    description: string;
    officer: string;
  }>;
}

export default function VerifyPage() {
  const { t, language } = useTranslation();
  const [searchParams] = useSearchParams();
  const [student, setStudent] = useState<Student | null>(null);
  const [isValid, setIsValid] = useState(false);
  const [verificationTime, setVerificationTime] = useState('');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const dataParam = searchParams.get('d') || searchParams.get('data');
    
    if (dataParam) {
      try {
        // 解码 base64 数据
        const decodedData = decodeURIComponent(atob(dataParam));
        const rawData = JSON.parse(decodedData);
        
        // 院系编号映射（编号 → 英文名称）
        const deptCodeMap: Record<string, string> = {
          '1': 'School of Medicine',
          '2': 'School of Nursing',
          '3': 'School of Pharmacy',
          '4': 'School of Dentistry',
          '5': 'School of Public Health',
          '6': 'School of Medical Technology',
        };
        
        // 专业编号映射（编号 → 英文名称）
        const majorCodeMap: Record<string, string> = {
          '101': 'Doctor of Medicine (MD)',
          '201': 'Bachelor of Nursing',
          '301': 'Bachelor of Pharmacy',
          '401': 'Bachelor of Dentistry',
          '501': 'Bachelor of Public Health',
          '601': 'Bachelor of Medical Technology',
        };
        
        // 处理入学时间格式（支持 YYYY.MM 和完整日期）
        let dateOfAdmission = rawData.d || rawData.dateOfAdmission || '';
        if (rawData.y && !rawData.d) {
          // 如果只有 y 字段（YYYY.MM 格式），转换为完整日期格式
          const [year, month] = rawData.y.split('.');
          dateOfAdmission = `${year}-${month || '09'}-01`;
        }
        
        // 处理院系（支持编号和名称两种格式）
        let school = rawData.s || rawData.school || '';
        if (rawData.d && deptCodeMap[rawData.d]) {
          school = deptCodeMap[rawData.d];
        } else if (rawData.d && !rawData.s) {
          school = rawData.d; // 如果是编号但不在映射中，直接使用
        }
        
        // 处理专业（支持编号和名称两种格式）
        let program = rawData.p || rawData.program || '';
        if (rawData.m && majorCodeMap[rawData.m]) {
          program = majorCodeMap[rawData.m];
        } else if (rawData.m && !rawData.p) {
          program = rawData.m; // 如果是编号但不在映射中，直接使用
        }
        
        // 性别映射
        const genderMap: Record<string, string> = {
          'm': 'male',
          'f': 'female',
        };
        
        // 学籍状态映射
        const statusMap: Record<string, string> = {
          'e': 'enrolled',
          'g': 'graduated',
          's': 'suspended',
        };
        
        // 将短参数名映射回完整字段名
        const studentData: Student = {
          id: rawData.id || '',
          studentId: rawData.sid || rawData.studentId || '',
          fullName: rawData.n || rawData.fullName || '',
          gender: genderMap[rawData.g] || rawData.gender || 'male',
          nationality: rawData.nat || rawData.nationality || '',
          dateOfBirth: rawData.dob || rawData.dateOfBirth || '',
          passportNo: rawData.pn || rawData.passportNo || '',
          dateOfAdmission: dateOfAdmission,
          dateOfIssue: dateOfAdmission, // 签发日期 = 入学时间
          college: rawData.c || rawData.college || 'Central International Medical College',
          school: school,
          program: program,
          duration: rawData.du ? `${rawData.du} years` : (rawData.duration || '5 years'),
          programYear: rawData.py ? `Year ${rawData.py}` : (rawData.programYear || 'Year 1'),
          status: statusMap[rawData.st] || rawData.status || 'enrolled',
          courses: rawData.courses || [],
          enrollmentRecords: rawData.enrollmentRecords || [],
          verificationCode: rawData.vc || rawData.verificationCode || '',
        };
        
        setStudent(studentData);
        setIsValid(true);
      } catch (error) {
        console.error('Failed to decode student data:', error);
        setIsValid(false);
      }
    } else {
      setIsValid(false);
    }
    
    // 设置验证时间
    const now = new Date();
    setVerificationTime(now.toLocaleString(language === 'zh' ? 'zh-CN' : language === 'ru' ? 'ru-RU' : language === 'ky' ? 'ky-KG' : 'en-US'));
    setIsLoading(false);
  }, [searchParams, language]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'enrolled':
        return 'bg-green-500 text-white';
      case 'graduated':
        return 'bg-blue-500 text-white';
      case 'suspended':
        return 'bg-red-500 text-white';
      default:
        return 'bg-gray-500 text-white';
    }
  };

  const getCourseStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
        return 'text-green-600';
      case 'failed':
        return 'text-red-600';
      case 'in-progress':
        return 'text-blue-600';
      default:
        return 'text-gray-600';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verifying...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="py-12 md:py-16">
        <div className="max-w-5xl mx-auto px-4 md:px-6">
          {/* 验证结果标题 */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            {isValid ? (
              <div className="flex items-center justify-center gap-3 mb-4">
                <CheckCircle className="w-12 h-12 text-green-500" />
                <h1 className="text-3xl md:text-4xl font-bold text-green-600">
                  {t('verify.successTitle')}
                </h1>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-3 mb-4">
                <XCircle className="w-12 h-12 text-red-500" />
                <h1 className="text-3xl md:text-4xl font-bold text-red-600">
                  {t('verify.failedTitle')}
                </h1>
              </div>
            )}
            <p className="text-muted-foreground">
              {t('verify.pageDesc')}
            </p>
          </motion.div>

          {/* 验证时间 */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="flex items-center justify-center gap-2 mb-8 text-sm text-muted-foreground"
          >
            <Clock className="w-4 h-4" />
            <span>{t('verify.verificationTime')}: {verificationTime}</span>
          </motion.div>

          {/* 学生信息卡片 */}
          {isValid && student && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white shadow-xl rounded-xl overflow-hidden border border-border"
            >
              {/* 顶部标题栏 */}
              <div className="bg-gradient-to-r from-primary to-primary/80 text-white py-6 px-8">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                    <GraduationCap className="w-10 h-10" />
                  </div>
                  <div>
                    <h2 className="text-xl md:text-2xl font-bold">
                      {t('verify.studentInfo')}
                    </h2>
                    <p className="text-white/80 text-sm">
                      Central International Medical College (CMSC)
                    </p>
                  </div>
                </div>
              </div>

              {/* 主体内容 */}
              <div className="p-6 md:p-8">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  {/* 左侧 - 照片和基本信息 */}
                  <div className="lg:col-span-4 space-y-4">
                    {/* 学生照片占位 */}
                    <div className="aspect-[3/4] bg-gradient-to-br from-primary/10 to-primary/20 rounded-lg flex items-center justify-center">
                      <div className="text-center">
                        <div className="w-20 h-20 mx-auto bg-primary/30 rounded-full flex items-center justify-center mb-2">
                          <span className="text-3xl text-white font-bold">
                            {student.fullName.charAt(0)}
                          </span>
                        </div>
                        <p className="text-xs text-primary/60">Student Photo</p>
                      </div>
                    </div>

                    {/* 学号 */}
                    <div className="bg-primary/5 border-l-4 border-primary p-3 rounded-r-lg">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {t('verify.studentId')}
                      </p>
                      <p className="font-mono font-bold text-primary text-lg">
                        {student.studentId}
                      </p>
                    </div>

                    {/* 验证码 */}
                    <div className="bg-muted rounded-lg p-3">
                      <p className="text-xs text-muted-foreground mb-1">
                        {t('verify.verificationCode')}
                      </p>
                      <p className="font-mono text-sm font-bold text-foreground">
                        {student.verificationCode}
                      </p>
                    </div>
                  </div>

                  {/* 右侧 - 详细信息 */}
                  <div className="lg:col-span-8 space-y-6">
                    {/* 个人信息 */}
                    <div>
                      <h3 className="font-bold text-foreground border-b border-border pb-2 mb-4 flex items-center gap-2">
                        <User className="w-5 h-5 text-primary" />
                        {t('verify.personalInfo')}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.fullName')}:</span>
                          <p className="font-medium text-foreground">{student.fullName}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.gender')}:</span>
                          <p className="font-medium text-foreground">
                            {t(`verify.gender.${student.gender}`)}
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.dateOfAdmission')}:</span>
                          <p className="font-medium text-foreground">{student.dateOfAdmission}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.dateOfIssue')}:</span>
                          <p className="font-medium text-foreground">{student.dateOfIssue}</p>
                        </div>
                      </div>
                    </div>

                    {/* 学术信息 */}
                    <div>
                      <h3 className="font-bold text-foreground border-b border-border pb-2 mb-4 flex items-center gap-2">
                        <BookOpen className="w-5 h-5 text-primary" />
                        {t('verify.academicInfo')}
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="md:col-span-2">
                          <span className="text-muted-foreground text-sm">{t('verify.college')}:</span>
                          <p className="font-medium text-foreground">{student.college}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.school')}:</span>
                          <p className="font-medium text-foreground">{student.school}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.program')}:</span>
                          <p className="font-medium text-foreground">{student.program}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.duration')}:</span>
                          <p className="font-medium text-foreground">{student.duration}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground text-sm">{t('verify.programYear')}:</span>
                          <p className="font-medium text-foreground">{student.programYear}</p>
                        </div>
                        <div className="md:col-span-2">
                          <span className="text-muted-foreground text-sm">{t('verify.status')}:</span>
                          <p>
                            <span className={`inline-block px-3 py-1 rounded text-xs font-bold uppercase ${getStatusColor(student.status)}`}>
                              {t(`verify.status.${student.status}`)}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 注册主任签名和日期 */}
                <div className="mt-8 pt-6 border-t border-border">
                  <div className="flex flex-wrap justify-between items-end gap-6">
                    {/* 注册主任签名 */}
                    <div className="text-center">
                      <div 
                        className="text-2xl md:text-3xl text-foreground mb-1 italic"
                        style={{ fontFamily: "'Dancing Script', cursive", fontWeight: 700 }}
                      >
                        Dr. Taaha al Safar
                      </div>
                      <div className="border-t border-foreground/30 w-32 mx-auto pt-1">
                        <p className="text-xs text-muted-foreground uppercase tracking-wider">
                          {t('verify.registrar')}
                        </p>
                      </div>
                    </div>
                    
                    {/* 签发日期 */}
                    <div className="text-right">
                      <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1">
                        {t('verify.dateOfIssue')}
                      </p>
                      <p className="font-mono font-medium text-foreground">
                        {student.dateOfIssue}
                      </p>
                    </div>
                  </div>
                </div>
                
                {/* 底部学校信息 */}
                <div className="mt-6 pt-6 border-t border-border">
                  <div className="flex flex-wrap justify-center gap-4 md:gap-8 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>54 Karasaeva Street, Bishkek</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      <span>info@cmsc.edu.kg</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>+996 (3222) 52559</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4" />
                      <span>www.cmsc.edu.kg</span>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* 验证失败提示 */}
          {!isValid && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="bg-white shadow-xl rounded-xl p-8 md:p-12 text-center border border-border max-w-2xl mx-auto"
            >
              <XCircle className="w-20 h-20 text-red-500 mx-auto mb-6" />
              <h2 className="text-2xl font-bold text-foreground mb-4">
                {t('verify.failedTitle')}
              </h2>
              <p className="text-muted-foreground mb-6">
                {t('verify.failedDesc')}
              </p>
              <p className="text-sm text-muted-foreground">
                {t('verify.failedHelp')}
              </p>
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}
