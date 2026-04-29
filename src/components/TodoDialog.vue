<template>
  <el-dialog
    :model-value="visible"
    :title="mode === 'add' ? '新建任务' : '编辑任务'"
    width="400px"
    @update:model-value="$emit('update:visible', $event)"
    @closed="resetForm"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="70px"
    >
      <el-form-item label="标题" prop="title">
        <el-input
          v-model="form.title"
          placeholder="请输入任务标题"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="描述">
        <el-input
          v-model="form.description"
          type="textarea"
          placeholder="请输入任务描述（可选）"
          maxlength="500"
          :rows="3"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="类型" prop="type">
        <el-radio-group v-model="form.type">
          <el-radio label="once">一次性</el-radio>
          <el-radio label="cycle">周期性</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="优先级" prop="priority">
        <el-select v-model="form.priority" placeholder="请选择优先级">
          <el-option
            v-for="(config, key) in PRIORITY_CONFIG"
            :key="key"
            :value="key"
            :label="config.label"
          >
            <span :style="{ color: config.color }">●</span>
            {{ config.label }}
          </el-option>
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="form.type === 'cycle'"
        label="周期"
        prop="cycleRule.frequency"
      >
        <el-select v-model="form.cycleRule.frequency" placeholder="请选择频率">
          <el-option value="daily" label="每日" />
          <el-option value="weekly" label="每周" />
          <el-option value="monthly" label="每月" />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="form.type === 'cycle' && form.cycleRule.frequency === 'weekly'"
        label="星期"
        prop="cycleRule.dayOfWeek"
      >
        <el-select v-model="form.cycleRule.dayOfWeek" placeholder="请选择星期">
          <el-option :value="0" label="周日" />
          <el-option :value="1" label="周一" />
          <el-option :value="2" label="周二" />
          <el-option :value="3" label="周三" />
          <el-option :value="4" label="周四" />
          <el-option :value="5" label="周五" />
          <el-option :value="6" label="周六" />
        </el-select>
      </el-form-item>

      <el-form-item
        v-if="form.type === 'cycle' && form.cycleRule.frequency === 'monthly'"
        label="日期"
        prop="cycleRule.dayOfMonth"
      >
        <el-select v-model="form.cycleRule.dayOfMonth" placeholder="请选择日期">
          <el-option
            v-for="day in 31"
            :key="day"
            :value="day"
            :label="`每月${day}日`"
          />
        </el-select>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:visible', false)">取消</el-button>
      <el-button type="primary" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue';
import { PRIORITY_CONFIG } from '@/types';
import type { Todo, TaskType, Priority, CycleRule } from '@/types';

const props = defineProps({
  visible: {
    type: Boolean,
    default: false,
  },
  mode: {
    type: String,
    default: 'add', // 'add' | 'edit'
  },
  todo: {
    type: Object,
    default: null,
  },
});

const emit = defineEmits(['update:visible', 'save']);

const formRef = ref();

const defaultForm = {
  title: '',
  description: '',
  type: 'once' as TaskType,
  priority: 'green' as Priority,
  isCompleted: false,
  cycleRule: {
    frequency: 'daily',
    dayOfWeek: undefined,
    dayOfMonth: undefined,
  },
};

const form = ref({ ...defaultForm });

const rules = {
  title: [
    { required: true, message: '请输入任务标题', trigger: 'blur' },
    { max: 100, message: '标题不能超过100个字符', trigger: 'blur' },
  ],
  type: [
    { required: true, message: '请选择任务类型', trigger: 'change' },
  ],
  priority: [
    { required: true, message: '请选择优先级', trigger: 'change' },
  ],
};

// 监听编辑模式下的数据变化
watch(
  () => props.todo,
  (newTodo) => {
    if (newTodo && props.mode === 'edit') {
      form.value = {
        title: newTodo.title || '',
        description: newTodo.description || '',
        type: newTodo.type || 'once',
        priority: newTodo.priority || 'green',
        isCompleted: newTodo.isCompleted || false,
        cycleRule: {
          frequency: newTodo.cycleRule?.frequency || 'daily',
          dayOfWeek: newTodo.cycleRule?.dayOfWeek,
          dayOfMonth: newTodo.cycleRule?.dayOfMonth,
        },
      };
    }
  },
  { immediate: true }
);

// 重置表单
function resetForm() {
  form.value = { ...defaultForm, cycleRule: { ...defaultForm.cycleRule } };
  formRef.value?.resetFields();
}

// 提交表单
async function handleSubmit() {
  try {
    await formRef.value.validate();

    const todoData = {
      title: form.value.title,
      description: form.value.description,
      type: form.value.type,
      priority: form.value.priority,
      isCompleted: form.value.isCompleted,
      cycleRule: form.value.type === 'cycle' ? { ...form.value.cycleRule } : undefined,
    };

    emit('save', todoData);
    emit('update:visible', false);
  } catch (error) {
    console.error('Validation failed:', error);
  }
}
</script>

<style scoped lang="scss">
.el-select {
  width: 100%;
}
</style>
