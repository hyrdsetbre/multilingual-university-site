import { useState, memo, useMemo } from 'react'
import { motion } from 'framer-motion'
import { Calendar, ArrowRight, X } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Image } from '@/components/ui/image'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { useActivities } from '@/data/campus'
import { useTranslation } from '@/i18n/I18nContext'

const CATEGORY_KEY_MAP: Record<string, string> = {
  // 中文
  '传统活动': 'traditional',
  '文化活动': 'cultural',
  '体育活动': 'sports',
  '学术竞赛': 'academic',
  '志愿服务': 'volunteer',
  '文艺活动': 'arts',
  // 英文
  'Traditional Events': 'traditional',
  'Cultural Events': 'cultural',
  'Sports Events': 'sports',
  'Academic Competitions': 'academic',
  'Volunteer Service': 'volunteer',
  'Arts & Culture': 'arts',
  // 吉尔吉斯语
  'Дастурдук иш-чаралар': 'traditional',
  'Маданият иш-чаралары': 'cultural',
  'Спорттук иш-чаралар': 'sports',
  'Академиялык байкоо': 'academic',
  'Волонтердик иш': 'volunteer',
  'Сәндиктүү иш-чаралар': 'arts',
  // 俄语
  'Традиционные мероприятия': 'traditional',
  'Культурные мероприятия': 'cultural',
  'Спортивные мероприятия': 'sports',
  'Академические конкурсы': 'academic',
  'Волонтёрская деятельность': 'volunteer',
  'Творческие мероприятия': 'arts',
}

const CATEGORY_TRANSLATION_KEYS: Record<string, string> = {
  traditional: 'campus.categoryTraditional',
  cultural: 'campus.categoryCultural',
  sports: 'campus.categorySports',
  academic: 'campus.categoryAcademic',
  volunteer: 'campus.categoryVolunteer',
  arts: 'campus.categoryArts',
}

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      delay: i * 0.08,
      ease: [0.16, 1, 0.3, 1],
    },
  }),
}

export default memo(function ActivitiesSection() {
  const { t } = useTranslation()
  const activities = useActivities()
  const [activeCategory, setActiveCategory] = useState<string>('all')
  const [selectedActivity, setSelectedActivity] = useState<any>(null)

  const categories = useMemo(
    () => [
      { value: 'all', label: t('common.all') },
      { value: 'traditional', label: t('campus.categoryTraditional') },
      { value: 'cultural', label: t('campus.categoryCultural') },
      { value: 'sports', label: t('campus.categorySports') },
      { value: 'academic', label: t('campus.categoryAcademic') },
      { value: 'volunteer', label: t('campus.categoryVolunteer') },
      { value: 'arts', label: t('campus.categoryArts') },
    ],
    [t],
  )

  const filtered = useMemo(() => {
    if (activeCategory === 'all') return activities
    return activities.filter((a) => {
      const catKey = CATEGORY_KEY_MAP[a.category] || ''
      return catKey === activeCategory
    })
  }, [activities, activeCategory])

  const getCategoryLabel = (category: string) => {
    const catKey = CATEGORY_KEY_MAP[category] || 'traditional'
    return t(CATEGORY_TRANSLATION_KEYS[catKey] ?? 'campus.categoryTraditional')
  }

  return (
    <section className="w-full">
      <div className="max-w-7xl mx-auto">
        {/* 标题区 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl md:text-4xl font-bold text-foreground">
            {t('campus.activitiesTitle')}
          </h2>
          <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
            {t('campus.activitiesDesc')}
          </p>
        </motion.div>

        {/* 分类筛选 */}
        <div className="flex flex-wrap justify-center gap-2 mb-10">
          {categories.map((cat) => (
            <Button
              key={cat.value}
              variant={activeCategory === cat.value ? 'default' : 'outline'}
              size="sm"
              onClick={() => setActiveCategory(cat.value)}
              className="rounded-full text-xs md:text-sm"
            >
              {cat.label}
            </Button>
          ))}
        </div>

        {/* 活动卡片网格 */}
        {filtered.length === 0 ? (
          <p className="text-center text-muted-foreground py-12">
            {t('campus.noActivities')}
          </p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filtered.map((activity, i) => (
              <motion.div
                key={activity.id}
                custom={i}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: '-60px' }}
                variants={cardVariants}
                whileHover={{ y: -6, transition: { duration: 0.25 } }}
              >
                <Card className="overflow-hidden h-full flex flex-col group">
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={activity.imageUrl}
                      alt={activity.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <Badge className="!absolute top-3 left-3 z-20 bg-primary/90 text-primary-foreground text-xs">
                      {getCategoryLabel(activity.category)}
                    </Badge>
                  </div>
                  <CardContent className="flex flex-col flex-1 p-5">
                    <h3 className="text-lg font-semibold text-foreground leading-snug line-clamp-2">
                      {activity.title}
                    </h3>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Calendar className="size-3.5" />
                        {activity.date}
                      </span>
                    </div>
                    <p className="mt-3 text-sm text-muted-foreground leading-relaxed line-clamp-3 flex-1">
                      {activity.description}
                    </p>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="mt-4 self-start text-primary hover:text-primary group/btn"
                      onClick={() => setSelectedActivity(activity)}
                    >
                      {t('common.learnMore')}
                      <ArrowRight className="size-3.5 ml-1 transition-transform group-hover/btn:translate-x-0.5" />
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* 活动详情对话框 */}
      <Dialog open={!!selectedActivity} onOpenChange={(open) => !open && setSelectedActivity(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {selectedActivity && (
            <>
              <DialogHeader>
                <DialogTitle className="text-xl">{selectedActivity.title}</DialogTitle>
                <DialogDescription className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Calendar className="size-4" />
                  {selectedActivity.date}
                  <span className="mx-2">•</span>
                  <Badge variant="secondary" className="text-xs">
                    {getCategoryLabel(selectedActivity.category)}
                  </Badge>
                </DialogDescription>
              </DialogHeader>
              <div className="mt-4">
                <div className="relative aspect-video rounded-lg overflow-hidden mb-4">
                  <Image
                    src={selectedActivity.imageUrl}
                    alt={selectedActivity.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-foreground leading-relaxed">
                  {selectedActivity.description}
                </p>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  )
})
