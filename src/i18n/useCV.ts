import { cv } from '../data/cv'
import { useLang } from './lang'

/** Nội dung CV theo ngôn ngữ đang chọn. */
export const useCV = () => cv[useLang().lang]
