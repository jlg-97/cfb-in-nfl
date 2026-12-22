{# Step 1: expand abbreviations used in draft data ("Ohio St." -> "Ohio State")
   and drop "University of" wording. #}
{% macro clean_college(col) %}
trim(
  regexp_replace(
  regexp_replace(
  regexp_replace(
  regexp_replace(
  regexp_replace(trim({{ col }}), ' St\.$', ' State'),
  ' St\. ', ' State '),
  ' Col\.$', ' College'),
  '^University of ', ''),
  ',\s*University of$', '')
)
{% endmacro %}

{# Step 2 (fallback only): also drop a trailing "University" / "College". #}
{% macro strip_suffix(col) %}
trim(regexp_replace({{ clean_college(col) }}, '\s+(University|Univ\.?|College)$', ''))
{% endmacro %}
